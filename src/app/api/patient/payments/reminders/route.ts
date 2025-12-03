import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

// This endpoint can be called by a cron job or scheduled task
// to send payment reminders for pending payments
export async function POST(req: Request) {
    try {
        // Verify this is an internal/system call (add authentication in production)
        const authHeader = req.headers.get('authorization');
        if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Find payments that are pending and older than 24 hours
        const oneDayAgo = new Date();
        oneDayAgo.setDate(oneDayAgo.getDate() - 1);

        const pendingPayments = await prisma.payment.findMany({
            where: {
                status: 'PENDING',
                createdAt: {
                    lte: oneDayAgo,
                },
            },
            include: {
                case: {
                    include: {
                        patient: {
                            include: {
                                user: {
                                    select: { name: true, email: true },
                                },
                            },
                        },
                    },
                },
            },
        });

        const remindersSent = [];

        for (const payment of pendingPayments) {
            try {
                const user = payment.case.patient.user;
                const emailHtml = `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="utf-8">
                        <style>
                            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                            .header { background: linear-gradient(135deg, #0284C7, #0EA5E9); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                            .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                            .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b; }
                            .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <div class="header">
                                <h1>Payment Reminder</h1>
                            </div>
                            <div class="content">
                                <p>Dear ${user.name},</p>
                                <p>This is a friendly reminder that you have a pending payment for your treatment plan.</p>
                                <div class="info-box">
                                    <p><strong>Payment Details:</strong></p>
                                    <p>Amount: ${payment.currency} ${payment.amount.toFixed(2)}</p>
                                    <p>Description: ${payment.label || payment.description || 'Treatment Payment'}</p>
                                    <p>Due Date: ${new Date(payment.createdAt).toLocaleDateString()}</p>
                                </div>
                                <p style="text-align: center;">
                                    <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/payments" class="button">Pay Now</a>
                                </p>
                                <p>If you have already made this payment, please ignore this reminder. If you have any questions, please contact our support team.</p>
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
                    user.email || '',
                    `Payment Reminder - ${payment.currency} ${payment.amount.toFixed(2)}`,
                    emailHtml
                );

                remindersSent.push(payment.id);
            } catch (error) {
                console.error(`Error sending reminder for payment ${payment.id}:`, error);
            }
        }

        return NextResponse.json({
            success: true,
            remindersSent: remindersSent.length,
            totalPending: pendingPayments.length,
        });
    } catch (error) {
        console.error('Error processing payment reminders:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

