import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET payment reminders for patient
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get all cases for patient
        const cases = await prisma.case.findMany({
            where: { patientId: session.user.id },
            select: { id: true },
        });

        const caseIds = cases.map(c => c.id);

        // Get pending payments with due dates
        const pendingPayments = await prisma.payment.findMany({
            where: {
                caseId: { in: caseIds },
                status: 'PENDING',
            },
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                    },
                },
                reminders: {
                    orderBy: { sentAt: 'desc' },
                    take: 1,
                },
            },
            orderBy: { dueDate: 'asc' },
        });

        // Calculate upcoming reminders (due within 7 days)
        const now = new Date();
        const sevenDaysFromNow = new Date();
        sevenDaysFromNow.setDate(now.getDate() + 7);

        const upcomingReminders = pendingPayments
            .filter(payment => {
                if (!payment.dueDate) return false;
                const dueDate = new Date(payment.dueDate);
                return dueDate <= sevenDaysFromNow && dueDate >= now;
            })
            .map(payment => ({
                id: payment.id,
                amount: payment.amount,
                currency: payment.currency,
                dueDate: payment.dueDate,
                caseId: payment.caseId,
                case: payment.case,
                daysUntilDue: payment.dueDate
                    ? Math.ceil(
                          (new Date(payment.dueDate).getTime() - now.getTime()) /
                              (1000 * 60 * 60 * 24)
                      )
                    : null,
                lastReminderSent: payment.reminders[0]?.sentAt || null,
            }));

        // Overdue payments
        const overduePayments = pendingPayments
            .filter(payment => {
                if (!payment.dueDate) return false;
                return new Date(payment.dueDate) < now;
            })
            .map(payment => ({
                id: payment.id,
                amount: payment.amount,
                currency: payment.currency,
                dueDate: payment.dueDate,
                caseId: payment.caseId,
                case: payment.case,
                daysOverdue: payment.dueDate
                    ? Math.ceil(
                          (now.getTime() - new Date(payment.dueDate).getTime()) /
                              (1000 * 60 * 60 * 24)
                      )
                    : null,
                lastReminderSent: payment.reminders[0]?.sentAt || null,
            }));

        return NextResponse.json({
            upcomingReminders,
            overduePayments,
            totalUpcoming: upcomingReminders.length,
            totalOverdue: overduePayments.length,
        });
    } catch (error) {
        console.error('Error fetching payment reminders:', error);
        return NextResponse.json(
            { error: 'Failed to fetch payment reminders' },
            { status: 500 }
        );
    }
}
