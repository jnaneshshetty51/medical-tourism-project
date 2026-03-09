import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from 'bcryptjs';
import { checkRateLimit, getRateLimitKey, rateLimitExceededResponse } from '@/lib/rateLimit';

/**
 * POST /api/auth/verify-backup-code
 * Verify a 2FA backup code. Consumes the code (one-time use).
 */
export async function POST(request: Request) {
    try {
        // Rate limit: 5 attempts per IP per 15 minutes
        const rateLimitKey = getRateLimitKey(request, 'auth:backup-code');
        const rateLimit = checkRateLimit(rateLimitKey, { limit: 5, windowSeconds: 900 });
        if (!rateLimit.allowed) {
            return rateLimitExceededResponse(rateLimit.resetAt);
        }

        const { email, code } = await request.json();

        if (!email || !code) {
            return NextResponse.json({ error: 'Email and code are required' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                twoFactorEnabled: true,
                twoFactorBackupCodes: true,
            },
        });

        if (!user || !user.twoFactorEnabled) {
            return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
        }

        if (!user.twoFactorBackupCodes) {
            return NextResponse.json({ error: 'No backup codes available' }, { status: 400 });
        }

        const hashedCodes: string[] = JSON.parse(user.twoFactorBackupCodes);
        const normalizedCode = code.trim().toUpperCase();

        // Find matching backup code
        let matchIndex = -1;
        for (let i = 0; i < hashedCodes.length; i++) {
            const isMatch = await bcrypt.compare(normalizedCode, hashedCodes[i]);
            if (isMatch) {
                matchIndex = i;
                break;
            }
        }

        if (matchIndex === -1) {
            return NextResponse.json({ error: 'Invalid backup code' }, { status: 400 });
        }

        // Remove used code (one-time use)
        hashedCodes.splice(matchIndex, 1);
        const remainingCodes = hashedCodes.length;

        await prisma.user.update({
            where: { id: user.id },
            data: {
                twoFactorBackupCodes: remainingCodes > 0 ? JSON.stringify(hashedCodes) : null,
            },
        });

        return NextResponse.json({
            valid: true,
            remainingCodes,
            userId: user.id,
            message: remainingCodes === 0
                ? 'Last backup code used. Please generate new backup codes.'
                : `Code accepted. ${remainingCodes} backup codes remaining.`,
        });
    } catch (error) {
        console.error('Error verifying backup code:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
