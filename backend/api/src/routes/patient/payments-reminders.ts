import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/patient/payments/reminders
 * Get payment reminders for patient
 */
router.get(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get all cases for patient
            const cases = await prisma.case.findMany({
                where: { patientId: userId },
                select: { id: true },
            });

            const caseIds = cases.map((c) => c.id);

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
                .filter((payment) => {
                    if (!payment.dueDate) return false;
                    const dueDate = new Date(payment.dueDate);
                    return dueDate <= sevenDaysFromNow && dueDate >= now;
                })
                .map((payment) => ({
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
                .filter((payment) => {
                    if (!payment.dueDate) return false;
                    return new Date(payment.dueDate) < now;
                })
                .map((payment) => ({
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

            return res.json({
                upcomingReminders,
                overduePayments,
                totalUpcoming: upcomingReminders.length,
                totalOverdue: overduePayments.length,
            });
        } catch (error: any) {
            console.error('Error fetching payment reminders:', error);
            return res.status(500).json({ error: 'Failed to fetch payment reminders' });
        }
    }
);

export default router;
