import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from 'bcryptjs';
import { encode } from 'next-auth/jwt';
import { checkRateLimit, getRateLimitKey, rateLimitExceededResponse } from '@/lib/rateLimit';

/**
 * POST /api/auth/login
 * Mobile app authentication endpoint.
 * Returns a NextAuth-compatible JWT that mobile apps can use as a Bearer token.
 * All existing backend routes using getServerSession will accept this token automatically.
 */
export async function POST(request: Request) {
    // Rate limit: 10 login attempts per IP per 15 minutes
    const rateLimitKey = getRateLimitKey(request, 'auth:login');
    const rateLimit = checkRateLimit(rateLimitKey, { limit: 10, windowSeconds: 900 });
    if (!rateLimit.allowed) {
        return rateLimitExceededResponse(rateLimit.resetAt);
    }

    try {
        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { error: 'Email and password are required' },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase().trim() },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                password: true,
                emailVerified: true,
            },
        });

        if (!user || !user.password) {
            return NextResponse.json(
                { error: 'Invalid email or password' },
                { status: 401 }
            );
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return NextResponse.json(
                { error: 'Invalid email or password' },
                { status: 401 }
            );
        }

        const secret = process.env.NEXTAUTH_SECRET;
        if (!secret && process.env.NODE_ENV === 'production') {
            throw new Error('NEXTAUTH_SECRET must be set in production');
        }

        const maxAge = 30 * 24 * 60 * 60; // 30 days in seconds

        // Create a NextAuth-compatible JWT so Bearer token auth works with
        // all existing getServerSession calls across the backend.
        const token = await encode({
            token: {
                sub: user.id,
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
            secret: secret || 'development-secret-change-in-production',
            maxAge,
        });

        const safeUser = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
        };

        return NextResponse.json({ token, user: safeUser });
    } catch (error) {
        console.error('[POST /api/auth/login] Error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
