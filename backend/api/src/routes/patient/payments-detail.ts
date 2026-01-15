import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/payments/:id
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: paymentId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const payment = await prisma.payment.findUnique({
                where: { id: paymentId },
                include: {
                    case: {
                        select: {
                            id: true,
                            treatmentType: true,
                            patientId: true,
                        },
                    },
                    invoice: true,
                    refunds: {
                        orderBy: {
                            createdAt: 'desc',
                        },
                    },
                },
            });

            if (!payment) {
                return res.status(404).json({ error: 'Payment not found' });
            }

            if (payment.case.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            return res.json({ payment });
        } catch (error) {
            console.error('Error fetching payment:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
