import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdminRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from '@/lib/email';
import { createNotification } from '@/lib/notificationService';
import { paymentReminderEmail } from '@/lib/email-templates';
import { sendPaymentReminderSMS } from '@/lib/sms-templates';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        // Allow admin sessions OR unauthenticated cron requests with valid CRON_SECRET header
        const cronSecret = request.headers.get('x-cron-secret');
        const validCronSecret = process.env.CRON_SECRET && cronSecret === process.env.CRON_SECRET;

        if (!session && !validCronSecret) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        if (session && !isAdminRole(session.user?.role as Role)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const now = new Date();
        const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);

        // Find pending payments older than 3 days
        const pendingPayments = await prisma.payment.findMany({
            where: {
                status: 'PENDING',
                createdAt: {
                    lte: threeDaysAgo,
                },
            },
            include: {
                case: {
                    include: {
                        patient: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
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

            const patient = payment.case.patient;

            // Send email reminder via template
            try {
                const paymentUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/payments`;
                const tpl = paymentReminderEmail({
                    patientName: patient.name || 'Patient',
                    amount: payment.amount,
                    currency: payment.currency,
                    description: payment.label || payment.description || 'Treatment Payment',
                    paymentId: payment.id,
                    daysPending: daysSinceCreated,
                    paymentUrl,
                    urgent: urgency === 'urgent',
                });
                await sendEmail(patient.email || '', tpl.subject, tpl.html);

                // Also send SMS reminder
                if (payment.case.patient) {
                    const patientRecord = await import('@medical-tourism-project/shared-utilities').then(m =>
                        m.prisma.patient.findUnique({ where: { userId: payment.case.patient!.id }, select: { phone: true } })
                    );
                    if (patientRecord?.phone) {
                        await sendPaymentReminderSMS({
                            to: patientRecord.phone,
                            patientName: patient.name || 'Patient',
                            amount: payment.amount,
                            currency: payment.currency,
                            dueDate: new Date(payment.createdAt).toLocaleDateString(),
                            paymentUrl,
                        }).catch(() => {/* non-blocking */});
                    }
                }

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

