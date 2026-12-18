import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import FacebookProvider from "next-auth/providers/facebook";
import CognitoProvider from "next-auth/providers/cognito";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from "bcryptjs";
import { logAudit } from "./audit";

export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(prisma),
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
        updateAge: 24 * 60 * 60, // Update session every 24 hours
    },
    secret: process.env.NEXTAUTH_SECRET || (() => {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('NEXTAUTH_SECRET must be set in production environment');
        }
        return "development-secret-change-in-production";
    })(),
    pages: {
        signIn: "/login",
        error: "/login",
    },
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Email and password are required");
                }

                const demoAccounts = ['admin@astraveda.com', 'hospital1@test.com', 'patient1@test.com', 'staff@astraveda.com'];
                const allowDemoLogin = process.env.NODE_ENV === 'development' && process.env.ENABLE_LOCAL_DEMO_LOGIN === 'true';
                if (!allowDemoLogin && demoAccounts.includes(credentials.email.trim().toLowerCase())) {
                    throw new Error("Invalid email or password");
                }

                const user = await prisma.user.findUnique({
                    where: {
                        email: credentials.email,
                    },
                    select: {
                        id: true,
                        email: true,
                        name: true,
                        role: true,
                        password: true,
                        emailVerified: true,
                        passwordChangedAt: true,
                    },
                });

                if (!user || !user.password) {
                    throw new Error("Invalid email or password");
                }

                // Enforce email verification in production
                if (process.env.NODE_ENV === 'production' && !user.emailVerified) {
                    throw new Error("EMAIL_NOT_VERIFIED");
                }

                const isPasswordValid = await bcrypt.compare(
                    credentials.password,
                    user.password
                );

                if (!isPasswordValid) {
                    throw new Error("Invalid email or password");
                }

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    emailVerified: user.emailVerified,
                    passwordChangedAt: user.passwordChangedAt,
                };
            },
        }),
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
            allowDangerousEmailAccountLinking: true,
        }),
        FacebookProvider({
            clientId: process.env.FACEBOOK_CLIENT_ID || "",
            clientSecret: process.env.FACEBOOK_CLIENT_SECRET || "",
            allowDangerousEmailAccountLinking: true,
        }),
        CognitoProvider({
            clientId: process.env.COGNITO_CLIENT_ID || "",
            clientSecret: process.env.COGNITO_CLIENT_SECRET || "",
            issuer: process.env.COGNITO_ISSUER || "",
            allowDangerousEmailAccountLinking: true,
        }),
    ],
    callbacks: {
        async signIn({ user, account, profile }) {
            // For OAuth providers, automatically verify email
            if (account?.provider !== "credentials" && user.email) {
                await prisma.user.update({
                    where: { email: user.email },
                    data: { emailVerified: new Date() },
                });
            }

            // Log successful sign-in
            if (user?.id) {
                await logAudit(user.id, 'LOGIN', 'User', user.id, {
                    provider: account?.provider,
                    role: (user as any).role
                });
            }

            return true;
        },
        async session({ session, token }) {
            // If token is null, session is invalid (password changed)
            if (!token) {
                return null as any;
            }

            if (token && session.user) {
                session.user.id = token.id as string;
                session.user.role = token.role as string;
                session.user.emailVerified = token.emailVerified as Date | null;
                session.user.profileCompleted = token.profileCompleted as boolean;
                session.user.preferredLanguage = token.preferredLanguage as string;

                // Verify password hasn't changed since token was issued
                if (token.id) {
                    const dbUser = await prisma.user.findUnique({
                        where: { id: token.id as string },
                        select: { passwordChangedAt: true },
                    });

                    const tokenPasswordChangedAt = token.passwordChangedAt as number | null;
                    const userPasswordChangedAt = dbUser?.passwordChangedAt?.getTime() || null;

                    // If password was changed after token was issued, invalidate session
                    if (userPasswordChangedAt && tokenPasswordChangedAt) {
                        if (userPasswordChangedAt > tokenPasswordChangedAt) {
                            return null as any; // Force re-authentication
                        }
                    } else if (userPasswordChangedAt && !tokenPasswordChangedAt) {
                        // User changed password but token doesn't have timestamp
                        return null as any;
                    }
                }
            }
            return session;
        },
        async jwt({ token, user, account, trigger }) {
            // On sign in, add user data to token
            if (user) {
                token.id = user.id;
                token.role = user.role;
                token.emailVerified = user.emailVerified;
                token.passwordChangedAt = (user as any).passwordChangedAt?.getTime() || null;
                token.iat = Math.floor(Date.now() / 1000); // Issued at time

                // Fetch profile completion status & language
                const dbUser = await prisma.user.findUnique({
                    where: { id: user.id },
                    select: {
                        profileCompleted: true,
                        preferredLanguage: true,
                        passwordChangedAt: true,
                    },
                });
                token.profileCompleted = dbUser?.profileCompleted || false;
                token.preferredLanguage = dbUser?.preferredLanguage || 'en';
                token.passwordChangedAt = dbUser?.passwordChangedAt?.getTime() || null;
            }

            // On session update, check if password was changed
            if (trigger === 'update' && token.id) {
                const dbUser = await prisma.user.findUnique({
                    where: { id: token.id as string },
                    select: { passwordChangedAt: true },
                });

                const currentPasswordChangedAt = dbUser?.passwordChangedAt?.getTime() || null;
                const tokenPasswordChangedAt = token.passwordChangedAt as number | null;

                // If password was changed after token was issued, invalidate session
                if (currentPasswordChangedAt && tokenPasswordChangedAt) {
                    if (currentPasswordChangedAt > tokenPasswordChangedAt) {
                        // Password was changed, invalidate token
                        return null as any; // This will force re-authentication
                    }
                }
            }

            return token;
        },
    },
    events: {
        async createUser({ user }) {
            // For OAuth users, mark email as verified
            if (user.email) {
                await prisma.user.update({
                    where: { id: user.id },
                    data: { emailVerified: new Date() },
                });
            }
        },
    },
};
