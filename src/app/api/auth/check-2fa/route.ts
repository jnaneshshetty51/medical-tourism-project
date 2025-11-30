import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const { email } = await req.json();

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email },
            select: { twoFactorEnabled: true },
        });

        return NextResponse.json({
            enabled: user?.twoFactorEnabled || false,
        });
    } catch (error) {
        console.error('Error checking 2FA status:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

