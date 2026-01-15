import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { verifyTOTPCode } from '@/lib/auth-utils';

export async function POST(req: Request) {
    try {
        const { email, code } = await req.json();

        if (!email || !code) {
            return NextResponse.json({ error: 'Email and code are required' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email },
            select: { id: true, twoFactorEnabled: true, twoFactorSecret: true },
        });

        if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
            return NextResponse.json({ error: '2FA not enabled for this account' }, { status: 400 });
        }

        const isValid = verifyTOTPCode(code, user.twoFactorSecret);

        if (!isValid) {
            return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 });
        }

        return NextResponse.json({
            success: true,
            userId: user.id,
        });
    } catch (error) {
        console.error('Error verifying 2FA:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

