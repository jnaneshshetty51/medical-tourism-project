import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { generateTOTPSecret, generateTOTPQRCode } from '@/lib/auth-utils';
import { sendEmail } from '@/lib/email';
import { twoFASetupEmail } from '@/lib/email-templates';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { email: true, name: true, twoFactorEnabled: true },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        if (user.twoFactorEnabled) {
            return NextResponse.json({ error: '2FA is already enabled' }, { status: 400 });
        }

        // Generate new secret
        const secret = generateTOTPSecret();
        const serviceName = 'AstraVeda Global Care';
        const accountName = user.email || user.name || 'User';

        // Generate QR code
        const qrCodeUrl = await generateTOTPQRCode(secret, accountName, serviceName);

        // Store secret temporarily (user needs to verify before enabling)
        // In a real app, you might want to store this in a session or temporary storage
        // For now, we'll return it and the user will verify in the next step

        return NextResponse.json({
            secret,
            qrCodeUrl,
            manualEntryKey: secret,
        });
    } catch (error) {
        console.error('Error setting up 2FA:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { secret, code } = await req.json();

        if (!secret || !code) {
            return NextResponse.json({ error: 'Secret and code are required' }, { status: 400 });
        }

        // Verify the code
        const { authenticator } = await import('otplib');
        const isValid = authenticator.verify({ token: code, secret });

        if (!isValid) {
            return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 });
        }

        // Enable 2FA
        await prisma.user.update({
            where: { id: session.user.id },
            data: {
                twoFactorEnabled: true,
                twoFactorSecret: secret,
            },
        });

        // Send 2FA enabled confirmation email
        try {
            if (session.user.email) {
                const tpl = twoFASetupEmail({
                    name: session.user.name || session.user.email,
                    action: 'ENABLED',
                });
                await sendEmail(session.user.email, tpl.subject, tpl.html);
            }
        } catch (emailErr) {
            console.error('Error sending 2FA setup email:', emailErr);
        }

        return NextResponse.json({
            success: true,
            message: 'Two-factor authentication enabled successfully',
        });
    } catch (error) {
        console.error('Error enabling 2FA:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

