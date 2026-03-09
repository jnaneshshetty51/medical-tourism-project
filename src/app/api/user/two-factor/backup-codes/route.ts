import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

/**
 * POST /api/user/two-factor/backup-codes
 * Generate 8 new backup codes. Invalidates previous backup codes.
 * Requires 2FA to be enabled.
 */
export async function POST() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { twoFactorEnabled: true },
        });

        if (!user?.twoFactorEnabled) {
            return NextResponse.json(
                { error: 'Two-factor authentication must be enabled to generate backup codes' },
                { status: 400 }
            );
        }

        // Generate 8 random 8-character codes (e.g., "ABCD-1234")
        const codes: string[] = [];
        for (let i = 0; i < 8; i++) {
            const raw = crypto.randomBytes(4).toString('hex').toUpperCase();
            codes.push(`${raw.slice(0, 4)}-${raw.slice(4, 8)}`);
        }

        // Hash the codes before storing
        const hashedCodes = await Promise.all(codes.map(code => bcrypt.hash(code, 10)));

        // Store hashed codes
        await prisma.user.update({
            where: { id: session.user.id },
            data: {
                twoFactorBackupCodes: JSON.stringify(hashedCodes),
            },
        });

        // Return plaintext codes — user must save these now
        return NextResponse.json({
            codes,
            message: 'Save these codes in a safe place. They will not be shown again.',
        });
    } catch (error) {
        console.error('Error generating backup codes:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

/**
 * DELETE /api/user/two-factor/backup-codes
 * Invalidate all backup codes.
 */
export async function DELETE() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await prisma.user.update({
            where: { id: session.user.id },
            data: { twoFactorBackupCodes: null },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting backup codes:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
