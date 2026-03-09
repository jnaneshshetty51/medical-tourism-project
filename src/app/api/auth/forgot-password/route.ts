import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { createVerificationToken, sendPasswordResetEmail } from '@/lib/auth-utils';
import { checkRateLimit, getRateLimitKey, rateLimitExceededResponse } from '@/lib/rateLimit';

export async function POST(req: Request) {
    try {
        // Rate limiting: 3 requests per IP per 15 minutes
        const rateLimitKey = getRateLimitKey(req, 'auth:forgot-password');
        const rateLimit = checkRateLimit(rateLimitKey, { limit: 3, windowSeconds: 900 });
        if (!rateLimit.allowed) {
            return rateLimitExceededResponse(rateLimit.resetAt);
        }

        const { email } = await req.json();

        if (!email) {
            return NextResponse.json(
                { message: 'Email is required' },
                { status: 400 }
            );
        }

        // Check if user exists
        const user = await prisma.user.findUnique({
            where: { email },
        });

        // Don't reveal if user exists or not (security best practice)
        // But still send email if user exists
        if (user) {
            // Generate password reset token
            const token = await createVerificationToken(email, 'password-reset');

            // Send password reset email
            try {
                await sendPasswordResetEmail(email, user.name, token);
            } catch (emailError) {
                console.error('Error sending password reset email:', emailError);
            }
        }

        // Always return success to prevent email enumeration
        return NextResponse.json(
            { 
                message: 'If an account exists with this email, a password reset link has been sent.',
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Forgot password error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}

