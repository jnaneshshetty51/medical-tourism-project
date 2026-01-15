import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/analytics
router.get(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const range = (req.query.range as string) || '30d';

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Calculate date range
            const now = new Date();
            let startDate = new Date();
            switch (range) {
                case '7d':
                    startDate.setDate(now.getDate() - 7);
                    break;
                case '30d':
                    startDate.setDate(now.getDate() - 30);
                    break;
                case '90d':
                    startDate.setDate(now.getDate() - 90);
                    break;
                case 'all':
                    startDate = new Date(0);
                    break;
                default:
                    startDate.setDate(now.getDate() - 30);
            }

            // Fetch all cases for the patient
            const cases = await prisma.case.findMany({
                where: {
                    patientId: userId,
                },
                include: {
                    quotes: true,
                    payments: {
                        where: {
                            status: 'SUCCESS',
                        },
                    },
                    messages: true,
                    files: true,
                    appointments: true,
                },
            });

            // Overview metrics
            const overview = {
                totalCases: cases.length,
                activeCases: cases.filter((c) => !['CLOSED', 'COMPLETED'].includes(c.status))
                    .length,
                totalSpent: cases.reduce(
                    (sum, c) => sum + c.payments.reduce((pSum, p) => pSum + p.amount, 0),
                    0
                ),
                totalMessages: cases.reduce((sum, c) => sum + c.messages.length, 0),
                totalDocuments: cases.reduce((sum, c) => sum + c.files.length, 0),
                totalAppointments: cases.reduce((sum, c) => sum + c.appointments.length, 0),
            };

            // Case status distribution
            const statusCounts: Record<string, number> = {};
            cases.forEach((c) => {
                statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
            });
            const caseStatusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
                status,
                count,
            }));

            // Treatment types
            const treatmentCounts: Record<string, number> = {};
            cases.forEach((c) => {
                if (c.treatmentType) {
                    treatmentCounts[c.treatmentType] = (treatmentCounts[c.treatmentType] || 0) + 1;
                }
            });
            const treatmentTypes = Object.entries(treatmentCounts)
                .map(([type, count]) => ({ type, count }))
                .sort((a, b) => b.count - a.count);

            // Payment history (by month)
            const paymentHistoryMap: Record<string, { amount: number; count: number }> = {};
            cases.forEach((c) => {
                c.payments.forEach((p) => {
                    if (p.createdAt >= startDate) {
                        const month = new Date(p.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                        });
                        if (!paymentHistoryMap[month]) {
                            paymentHistoryMap[month] = { amount: 0, count: 0 };
                        }
                        paymentHistoryMap[month].amount += p.amount;
                        paymentHistoryMap[month].count += 1;
                    }
                });
            });

            const paymentHistory = Object.entries(paymentHistoryMap).map(([month, data]) => ({
                month,
                ...data,
            }));

            return res.json({
                overview,
                caseStatusDistribution,
                treatmentTypes,
                paymentHistory,
            });
        } catch (error) {
            console.error('Error fetching patient analytics:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
