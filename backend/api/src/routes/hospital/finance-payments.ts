import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/finance/payments
router.get(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const status = req.query.status as string | undefined;
            const startDate = req.query.startDate as string | undefined;
            const endDate = req.query.endDate as string | undefined;
            const paymentMethod = req.query.paymentMethod as string | undefined;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            // Get all cases for this hospital
            const hospitalCases = await prisma.case.findMany({
                where: {
                    hospitalAssignments: {
                        some: { hospitalId: hospitalUser.hospitalId },
                    },
                },
                select: { id: true },
            });

            const caseIds = hospitalCases.map((c) => c.id);

            const where: any = {
                caseId: { in: caseIds },
            };

            if (status) where.status = status;
            if (paymentMethod) where.paymentMethod = paymentMethod;
            if (startDate || endDate) {
                where.createdAt = {};
                if (startDate) where.createdAt.gte = new Date(startDate);
                if (endDate) where.createdAt.lte = new Date(endDate);
            }

            const payments = await prisma.payment.findMany({
                where,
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
                orderBy: { createdAt: 'desc' },
            });

            // Calculate aging for outstanding payments
            const now = new Date();
            const paymentsWithAging = payments.map((payment) => {
                let agingDays = 0;
                if (payment.status === 'PENDING' && payment.dueDate) {
                    agingDays = Math.floor(
                        (now.getTime() - new Date(payment.dueDate).getTime()) / (1000 * 60 * 60 * 24)
                    );
                }

                return {
                    ...payment,
                    agingDays,
                    isOverdue: agingDays > 0,
                };
            });

            // Calculate summary metrics
            const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
            const paidAmount = payments.filter((p) => p.status === 'PAID').reduce((sum, p) => sum + p.amount, 0);
            const pendingAmount = payments.filter((p) => p.status === 'PENDING').reduce((sum, p) => sum + p.amount, 0);
            const refundedAmount = payments.reduce((sum, p) => sum + (p.refundAmount || 0), 0);

            return res.json({
                payments: paymentsWithAging,
                summary: {
                    totalRevenue,
                    paidAmount,
                    pendingAmount,
                    refundedAmount,
                    totalPayments: payments.length,
                    paidCount: payments.filter((p) => p.status === 'PAID').length,
                    pendingCount: payments.filter((p) => p.status === 'PENDING').length,
                    overdueCount: paymentsWithAging.filter((p) => p.isOverdue).length,
                },
            });
        } catch (error) {
            console.error('Error fetching payments:', error);
            return res.status(500).json({ error: 'Failed to fetch payments' });
        }
    }
);

// POST /api/hospital/finance/payments
router.post(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const {
                caseId,
                amount,
                paymentMethod,
                transactionId,
                payerName,
                payerEmail,
                notes,
            } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!caseId || !amount || !paymentMethod) {
                return res.status(400).json({
                    error: 'Case ID, amount, and payment method are required',
                });
            }

            // Generate receipt number
            const receiptNumber = `REC-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

            const payment = await prisma.payment.create({
                data: {
                    caseId,
                    amount,
                    currency: 'USD',
                    status: 'PAID',
                    paymentMethod,
                    transactionId,
                    receiptNumber,
                    paidDate: new Date(),
                    payerName,
                    payerEmail,
                    notes,
                    type: 'MANUAL_ENTRY',
                },
                include: {
                    case: {
                        include: {
                            patient: true,
                        },
                    },
                },
            });

            return res.status(201).json({ payment });
        } catch (error) {
            console.error('Error recording payment:', error);
            return res.status(500).json({ error: 'Failed to record payment' });
        }
    }
);

export default router;
