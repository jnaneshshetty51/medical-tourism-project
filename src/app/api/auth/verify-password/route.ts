import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                password: true,
                emailVerified: true,
                twoFactorEnabled: true,
            },
        });

        if (!user || !user.password) {
            return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
        }

        /*
        if (!user.emailVerified) {
            return NextResponse.json({ error: 'EMAIL_NOT_VERIFIED' }, { status: 401 });
        }
        */

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
        }

        return NextResponse.json({
            success: true,
            requires2FA: user.twoFactorEnabled || false,
        });
    } catch (error) {
        console.error('Error verifying password:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

