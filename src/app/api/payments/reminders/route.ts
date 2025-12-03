import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { createNotification } from '@/lib/notificationService';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        
        // Allow admin or system (cron job) to trigger reminders
        if (session && !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const now = new Date();
        const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
        const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

        // Find pending payments
        const pendingPayments = await prisma.payment.findMany({
            where: {
                status: 'PENDING',
                createdAt: {
                    lte: threeDaysFromNow, // Only send reminders for payments older than 3 days
                },
            },
            include: {
                case: {
                    include: {
                        patient: {
                            include: {
                                user: {
                                    select: {
                                        id: true,
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        const remindersSent = [];

        for (const payment of pendingPayments) {
            const daysSinceCreated = Math.floor(
                (now.getTime() - payment.createdAt.getTime()) / (24 * 60 * 60 * 1000)
            );

            // Skip if reminder was sent recently (check via case history or metadata)
            const recentReminder = await prisma.caseHistory.findFirst({
                where: {
                    caseId: payment.caseId,
                    action: 'PAYMENT_REMINDER_SENT',
                    details: { contains: payment.id },
                    createdAt: {
                        gte: new Date(now.getTime() - 24 * 60 * 60 * 1000), // Last 24 hours
                    },
                },
            });

            if (recentReminder) {
                continue;
            }

            // Determine reminder type based on days since payment was created
            let reminderType = '';
            let subject = '';
            let urgency = '';

            if (daysSinceCreated >= 7) {
                reminderType = 'urgent';
                subject = `Urgent: Payment Reminder - ${payment.currency} ${payment.amount.toFixed(2)}`;
                urgency = 'urgent';
            } else if (daysSinceCreated >= 3) {
                reminderType = 'standard';
                subject = `Payment Reminder - ${payment.currency} ${payment.amount.toFixed(2)}`;
                urgency = 'standard';
            } else {
                continue; // Skip payments less than 3 days old
            }

            const patient = payment.case.patient.user;

            // Send email reminder
            try {
                const emailHtml = `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="utf-8">
                        <style>
                            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                            .header { background: ${urgency === 'urgent' ? '#ef4444' : 'linear-gradient(135deg, #0284C7, #0EA5E9)'}; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                            .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                            .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${urgency === 'urgent' ? '#ef4444' : '#10b981'}; }
                            .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                            .urgent { color: #ef4444; font-weight: bold; }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <div class="header">
                                <h1>${urgency === 'urgent' ? '⚠️ Payment Reminder' : 'Payment Reminder'}</h1>
                            </div>
                            <div class="content">
                                <p>Dear ${patient.name},</p>
                                <p>This is a friendly reminder that you have a pending payment.</p>
                                ${urgency === 'urgent' ? '<p class="urgent">This payment is overdue. Please complete it as soon as possible to avoid any delays in your treatment.</p>' : ''}
                                <div class="info-box">
                                    <p><strong>Payment Details:</strong></p>
                                    <p>Amount: <strong>${payment.currency} ${payment.amount.toFixed(2)}</strong></p>
                                    <p>Description: ${payment.label || payment.description || 'Treatment Payment'}</p>
                                    <p>Payment ID: ${payment.id.slice(0, 8)}</p>
                                    <p>Created: ${new Date(payment.createdAt).toLocaleDateString()}</p>
                                </div>
                                <p style="text-align: center;">
                                    <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/payments" class="button">Pay Now</a>
                                </p>
                                <p>If you have already made this payment, please ignore this reminder. Our system will update automatically once payment is processed.</p>
                                <p>Best regards,<br>The AstraVeda Global Care Team</p>
                            </div>
                            <div class="footer">
                                <p>This is an automated email. Please do not reply directly to this message.</p>
                            </div>
                        </div>
                    </body>
                    </html>
                `;

                await sendEmail(patient.email || '', subject, emailHtml);

                // Create in-app notification
                await createNotification({
                    userId: patient.id,
                    type: 'PAYMENT',
                    title: urgency === 'urgent' ? 'Urgent: Payment Reminder' : 'Payment Reminder',
                    message: `You have a pending payment of ${payment.currency} ${payment.amount.toFixed(2)}`,
                    link: `/patient/payments`,
                    metadata: {
                        paymentId: payment.id,
                        caseId: payment.caseId,
                        urgency,
                    },
                });

                // Log reminder in case history
                await prisma.caseHistory.create({
                    data: {
                        caseId: payment.caseId,
                        action: 'PAYMENT_REMINDER_SENT',
                        details: `${reminderType} reminder sent for payment ${payment.id}`,
                        performedBy: 'SYSTEM',
                    },
                });

                remindersSent.push({
                    paymentId: payment.id,
                    type: reminderType,
                    sentAt: now,
                });
            } catch (emailError) {
                console.error(`Error sending reminder for payment ${payment.id}:`, emailError);
            }
        }

        return NextResponse.json({
            success: true,
            remindersSent: remindersSent.length,
            details: remindersSent,
        });
    } catch (error: any) {
        console.error('Error processing payment reminders:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

