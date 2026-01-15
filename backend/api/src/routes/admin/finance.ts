/**
 * Admin API - Finance Management Routes
 * Allows admins to view and manage all financial data
 */

import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/admin/finance/payments
router.get(
    '/payments',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const page = parseInt((req.query.page as string) || '1');
            const limit = parseInt((req.query.limit as string) || '50');
            const status = req.query.status as string | undefined;
            const startDate = req.query.startDate as string | undefined;
            const endDate = req.query.endDate as string | undefined;
            const paymentMethod = req.query.paymentMethod as string | undefined;
            const caseId = req.query.caseId as string | undefined;

            const skip = (page - 1) * limit;

            const where: any = {};

            if (status) where.status = status;
            if (paymentMethod) where.paymentMethod = paymentMethod;
            if (caseId) where.caseId = caseId;
            if (startDate || endDate) {
                where.createdAt = {};
                if (startDate) where.createdAt.gte = new Date(startDate);
                if (endDate) where.createdAt.lte = new Date(endDate);
            }

            const [payments, total] = await Promise.all([
                prisma.payment.findMany({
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
                        invoice: true,
                        refunds: {
                            where: {
                                status: { in: ['PENDING', 'PROCESSED'] },
                            },
                        },
                    },
                    skip,
                    take: limit,
                    orderBy: { createdAt: 'desc' },
                }),
                prisma.payment.count({ where }),
            ]);

            // Calculate summary
            const summary = await prisma.payment.aggregate({
                where,
                _sum: {
                    amount: true,
                    refundAmount: true,
                },
                _count: true,
            });

            return res.json({
                payments,
                total,
                page,
                limit,
                summary: {
                    totalAmount: summary._sum.amount || 0,
                    totalRefunds: summary._sum.refundAmount || 0,
                    netAmount: (summary._sum.amount || 0) - (summary._sum.refundAmount || 0),
                    count: summary._count,
                },
            });
        } catch (error) {
            console.error('Error fetching payments:', error);
            return res.status(500).json({ error: 'Failed to fetch payments' });
        }
    }
);

// GET /api/admin/finance/settlements
router.get(
    '/settlements',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const page = parseInt((req.query.page as string) || '1');
            const limit = parseInt((req.query.limit as string) || '50');
            const hospitalId = req.query.hospitalId as string | undefined;
            const status = req.query.status as string | undefined;
            const startDate = req.query.startDate as string | undefined;
            const endDate = req.query.endDate as string | undefined;

            const skip = (page - 1) * limit;

            const where: any = {};

            if (hospitalId) where.hospitalId = hospitalId;
            if (status) where.status = status;
            if (startDate || endDate) {
                where.periodStart = {};
                if (startDate) where.periodStart.gte = new Date(startDate);
                if (endDate) where.periodStart.lte = new Date(endDate);
            }

            const [settlements, total] = await Promise.all([
                prisma.commissionRecord.findMany({
                    where,
                    include: {
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                    skip,
                    take: limit,
                    orderBy: { periodStart: 'desc' },
                }),
                prisma.commissionRecord.count({ where }),
            ]);

            // Calculate summary
            const summary = await prisma.commissionRecord.aggregate({
                where,
                _sum: {
                    amount: true,
                },
                _count: true,
            });

            return res.json({
                settlements,
                total,
                page,
                limit,
                summary: {
                    totalAmount: summary._sum.amount || 0,
                    count: summary._count,
                },
            });
        } catch (error) {
            console.error('Error fetching settlements:', error);
            return res.status(500).json({ error: 'Failed to fetch settlements' });
        }
    }
);

// GET /api/admin/finance/invoices
router.get(
    '/invoices',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const page = parseInt((req.query.page as string) || '1');
            const limit = parseInt((req.query.limit as string) || '50');
            const startDate = req.query.startDate as string | undefined;
            const endDate = req.query.endDate as string | undefined;

            const skip = (page - 1) * limit;

            const where: any = {};

            if (startDate || endDate) {
                where.createdAt = {};
                if (startDate) where.createdAt.gte = new Date(startDate);
                if (endDate) where.createdAt.lte = new Date(endDate);
            }

            const [invoices, total] = await Promise.all([
                prisma.invoice.findMany({
                    where,
                    include: {
                        payment: {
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
                        },
                    },
                    skip,
                    take: limit,
                    orderBy: { createdAt: 'desc' },
                }),
                prisma.invoice.count({ where }),
            ]);

            return res.json({
                invoices,
                total,
                page,
                limit,
            });
        } catch (error) {
            console.error('Error fetching invoices:', error);
            return res.status(500).json({ error: 'Failed to fetch invoices' });
        }
    }
);

// GET /api/admin/finance/commissions
router.get(
    '/commissions',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const page = parseInt((req.query.page as string) || '1');
            const limit = parseInt((req.query.limit as string) || '50');
            const hospitalId = req.query.hospitalId as string | undefined;
            const status = req.query.status as string | undefined;

            const skip = (page - 1) * limit;

            const where: any = {};

            if (hospitalId) where.hospitalId = hospitalId;
            if (status) where.status = status;

            const [commissions, total] = await Promise.all([
                prisma.commissionRecord.findMany({
                    where,
                    include: {
                        hospital: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                    skip,
                    take: limit,
                    orderBy: { createdAt: 'desc' },
                }),
                prisma.commissionRecord.count({ where }),
            ]);

            // Calculate summary
            const summary = await prisma.commissionRecord.aggregate({
                where,
                _sum: {
                    amount: true,
                },
                _count: true,
            });

            return res.json({
                commissions,
                total,
                page,
                limit,
                summary: {
                    totalAmount: summary._sum.amount || 0,
                    count: summary._count,
                },
            });
        } catch (error) {
            console.error('Error fetching commissions:', error);
            return res.status(500).json({ error: 'Failed to fetch commissions' });
        }
    }
);

// POST /api/admin/finance/overrides
router.post(
    '/overrides',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const {
                paymentId,
                amount,
                reason,
                type, // 'ADJUST', 'WAIVE', 'REFUND'
            } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!paymentId || !amount || !reason || !type) {
                return res.status(400).json({
                    error: 'Payment ID, amount, reason, and type are required',
                });
            }

            const payment = await prisma.payment.findUnique({
                where: { id: paymentId },
            });

            if (!payment) {
                return res.status(404).json({ error: 'Payment not found' });
            }

            // Create financial override record
            // Note: This would typically be stored in a FinancialOverride table
            // For now, we'll update the payment and log the override
            let updatedPayment;
            if (type === 'ADJUST') {
                updatedPayment = await prisma.payment.update({
                    where: { id: paymentId },
                    data: {
                        amount: parseFloat(amount),
                        description: `${payment.description || ''}\n[OVERRIDE] ${reason} - Adjusted by Admin`,
                    },
                });
            } else if (type === 'WAIVE') {
                updatedPayment = await prisma.payment.update({
                    where: { id: paymentId },
                    data: {
                        amount: 0,
                        status: 'PAID',
                        description: `${payment.description || ''}\n[OVERRIDE] ${reason} - Waived by Admin`,
                    },
                });
            } else if (type === 'REFUND') {
                // Create refund record
                await prisma.refund.create({
                    data: {
                        paymentId,
                        amount: parseFloat(amount),
                        reason,
                        status: 'PROCESSED',
                        processedBy: userId,
                        refundType: amount === payment.amount ? 'FULL' : 'PARTIAL',
                    },
                });

                updatedPayment = await prisma.payment.update({
                    where: { id: paymentId },
                    data: {
                        refundAmount: (payment.refundAmount || 0) + parseFloat(amount),
                        status: parseFloat(amount) === payment.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED',
                        description: `${payment.description || ''}\n[OVERRIDE] ${reason} - Refunded by Admin`,
                    },
                });
            }

            // Log audit entry
            await prisma.auditLog.create({
                data: {
                    userId,
                    action: 'FINANCIAL_OVERRIDE',
                    resource: 'Payment',
                    resourceId: paymentId,
                    details: JSON.stringify({
                        type,
                        amount,
                        reason,
                        originalAmount: payment.amount,
                    }),
                },
            });

            return res.json({
                success: true,
                payment: updatedPayment,
            });
        } catch (error: any) {
            console.error('Error creating financial override:', error);
            return res.status(500).json({ error: error.message || 'Failed to create override' });
        }
    }
);

// GET /api/admin/finance/overrides
router.get(
    '/overrides',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const page = parseInt((req.query.page as string) || '1');
            const limit = parseInt((req.query.limit as string) || '50');

            const skip = (page - 1) * limit;

            // Get financial overrides from audit log
            const [overrides, total] = await Promise.all([
                prisma.auditLog.findMany({
                    where: {
                        action: 'FINANCIAL_OVERRIDE',
                    },
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                    skip,
                    take: limit,
                    orderBy: { createdAt: 'desc' },
                }),
                prisma.auditLog.count({
                    where: {
                        action: 'FINANCIAL_OVERRIDE',
                    },
                }),
            ]);

            return res.json({
                overrides,
                total,
                page,
                limit,
            });
        } catch (error) {
            console.error('Error fetching overrides:', error);
            return res.status(500).json({ error: 'Failed to fetch overrides' });
        }
    }
);

export default router;
