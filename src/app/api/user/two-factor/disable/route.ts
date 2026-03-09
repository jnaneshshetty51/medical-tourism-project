import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from '@/lib/email';
import { twoFASetupEmail } from '@/lib/email-templates';

export async function POST() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json(
                { message: 'Unauthorized' },
                { status: 401 }
            );
        }

        await prisma.user.update({
            where: { id: session.user.id },
            data: {
                twoFactorEnabled: false,
                twoFactorSecret: null,
            },
        });

        // Send 2FA disabled security alert email
        try {
            if (session.user.email) {
                const tpl = twoFASetupEmail({
                    name: session.user.name || session.user.email,
                    action: 'DISABLED',
                });
                await sendEmail(session.user.email, tpl.subject, tpl.html);
            }
        } catch (emailErr) {
            console.error('Error sending 2FA disable email:', emailErr);
        }

        return NextResponse.json({
            message: 'Two-factor authentication disabled successfully',
        });
    } catch (error) {
        console.error('Error disabling 2FA:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}

