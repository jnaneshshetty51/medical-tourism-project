import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/patient/payments
 * Get all payments for the authenticated patient
 */
router.get('/', authenticate, requireRole(ROLES.PATIENT), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const status = req.query.status as string;
        const type = req.query.type as string;
        const startDate = req.query.startDate as string;
        const endDate = req.query.endDate as string;

        const where: any = {
            case: { patientId: req.user.id },
        };

        if (status) {
            where.status = status;
        }

        if (type) {
            where.type = type;
        }

        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) {
                where.createdAt.gte = new Date(startDate);
            }
            if (endDate) {
                where.createdAt.lte = new Date(endDate);
            }
        }

        const payments = await prisma.payment.findMany({
            where,
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        status: true,
                    },
                },
                invoice: true,
                refunds: {
                    where: {
                        status: {
                            in: ['PENDING', 'PROCESSED'],
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        // Calculate summary statistics
        const totalPaid = payments
            .filter((p) => p.status === 'SUCCESS' || p.status === 'COMPLETED')
            .reduce((sum, p) => sum + (p.amount || 0), 0);

        const pendingAmount = payments
            .filter((p) => p.status === 'PENDING')
            .reduce((sum, p) => sum + (p.amount || 0), 0);

        // Calculate total due from accepted quotes
        const acceptedQuotes = await prisma.quote.findMany({
            where: {
                case: { patientId: req.user.id },
                status: 'ACCEPTED',
            },
        });

        const totalDue = acceptedQuotes.reduce(
            (sum, q) => sum + (q.costMin || q.costMax || 0),
            0
        );

        const stats = {
            totalPaid,
            pendingAmount,
            totalDue,
            totalPayments: payments.length,
            successfulPayments: payments.filter(
                (p) => p.status === 'SUCCESS' || p.status === 'COMPLETED'
            ).length,
        };

        res.json({ payments, stats });
    } catch (error: any) {
        console.error('Error fetching patient payments:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
