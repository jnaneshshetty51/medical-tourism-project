import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { reason } = body;

        // Find the hospital user registration
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { id },
            include: {
                user: true,
                hospital: true,
            },
        });

        if (!hospitalUser) {
            return NextResponse.json(
                { error: 'Registration not found' },
                { status: 404 }
            );
        }

        // Send rejection email before deleting
        try {
            const rejectionEmailHtml = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #ef4444; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                        .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444; }
                        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Registration Review Update</h1>
                        </div>
                        <div class="content">
                            <p>Dear ${hospitalUser.user.name || 'Hospital Partner'},</p>
                            <p>Thank you for your interest in partnering with AstraVeda Global Care.</p>
                            <p>Unfortunately, we are unable to approve your hospital registration at this time.</p>
                            ${reason ? `
                                <div class="info-box">
                                    <p><strong>Reason:</strong></p>
                                    <p>${reason}</p>
                                </div>
                            ` : ''}
                            <p>If you believe this is an error or have additional information to provide, please contact our support team for further assistance.</p>
                            <p>Thank you for your understanding.</p>
                            <p>Best regards,<br>The AstraVeda Global Care Team</p>
                        </div>
                        <div class="footer">
                            <p>This is an automated email. Please do not reply directly to this message.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            await sendEmail(
                hospitalUser.user.email!,
                'Hospital Registration Status - AstraVeda Global Care',
                rejectionEmailHtml
            );
        } catch (emailError) {
            console.error('Error sending rejection email:', emailError);
        }

        // Delete the hospital user and optionally the user account
        // We'll keep the user account but remove hospital membership
        await prisma.hospitalUser.delete({
            where: { id },
        });

        // Optionally delete the user account if no other associations
        // For now, we'll keep it but could delete if needed

        return NextResponse.json({
            success: true,
            message: 'Registration rejected and user notified',
        });
    } catch (error: any) {
        console.error('Error rejecting registration:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

