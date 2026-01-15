import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * POST /api/patient/cases/:id/cancel
 * Cancel a case by patient
 */
router.post(
    '/:id/cancel',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id } = req.params;
            const { reason } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Fetch case and verify ownership
            const caseRecord = await prisma.case.findUnique({
                where: { id },
                include: {
                    payments: {
                        where: {
                            status: 'SUCCESS', // Only care about successful payments for refunds
                        },
                    },
                },
            });

            if (!caseRecord) {
                return res.status(404).json({ error: 'Case not found' });
            }

            if (caseRecord.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            if (caseRecord.status === 'CANCELLED_BY_PATIENT') {
                return res.status(400).json({ error: 'Case is already cancelled' });
            }

            // Transaction to update case and create pending refunds
            await prisma.$transaction(async (tx) => {
                // 1. Update case status
                await tx.case.update({
                    where: { id },
                    data: {
                        status: 'CANCELLED_BY_PATIENT',
                        internalNotes: caseRecord.internalNotes
                            ? `${caseRecord.internalNotes}\n[${new Date().toISOString()}] Cancelled by patient. Reason: ${reason}`
                            : `[${new Date().toISOString()}] Cancelled by patient. Reason: ${reason}`,
                    },
                });

                // 2. Log history
                await tx.caseHistory.create({
                    data: {
                        caseId: id,
                        action: 'STATUS_CHANGE',
                        details: `Case cancelled by patient. Reason: ${reason}`,
                        performedBy: userId,
                    },
                });

                // 3. Create Refund requests for eligible payments
                // Any successful payment is potentially refundable upon cancellation
                if (caseRecord.payments.length > 0) {
                    for (const payment of caseRecord.payments) {
                        // Check if a refund already exists (skip if so to avoid duplicates)
                        const existingRefund = await tx.refund.findFirst({
                            where: { paymentId: payment.id },
                        });

                        if (!existingRefund) {
                            await tx.refund.create({
                                data: {
                                    paymentId: payment.id,
                                    amount: payment.amount, // Request full amount by default, admin can adjust
                                    reason: 'Automatic refund request due to case cancellation',
                                    status: 'PENDING',
                                    refundType: 'FULL',
                                    requestedBy: userId,
                                    notes: `Cancellation Reason: ${reason}`,
                                },
                            });
                        }
                    }
                }
            });

            return res.json({
                success: true,
                message: 'Case cancelled and refund requests submitted.',
            });
        } catch (error: any) {
            console.error('Error cancelling case:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
