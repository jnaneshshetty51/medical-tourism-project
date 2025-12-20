import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            role: string;
            emailVerified?: Date | null;
            profileCompleted?: boolean;
            preferredLanguage?: string;
        } & DefaultSession["user"];
    }

    interface User {
        role: string;
        emailVerified?: Date | null;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        role: string;
        emailVerified?: Date | null;
        profileCompleted?: boolean;
        preferredLanguage?: string;
        passwordChangedAt?: number | null; // Timestamp of password change
        iat?: number; // Issued at time
    }
}
