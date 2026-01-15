import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, logCaseHistory, createNotification } from '@medical-tourism-project/shared-utilities';

const router = Router();

// POST /api/patient/quotes/:id/reject
router.post(
    '/:id/reject',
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

            // Get the quote and verify it belongs to the patient's case
            const quote = await prisma.quote.findUnique({
                where: { id },
                include: {
                    case: true,
                },
            });

            if (!quote) {
                return res.status(404).json({ error: 'Quote not found' });
            }

            // Verify the case belongs to the logged-in patient
            if (quote.case.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            // Update quote status
            const updatedQuote = await prisma.quote.update({
                where: { id },
                data: {
                    status: 'REJECTED',
                    rejectedAt: new Date(),
                    notes: reason
                        ? `${quote.notes || ''}\n\nRejection reason: ${reason}`.trim()
                        : quote.notes,
                },
            });

            // Create history entry
            await logCaseHistory(
                quote.caseId,
                'QUOTE_REJECTED',
                `Quote #${id.slice(0, 8)} rejected${reason ? `: ${reason}` : ''}`,
                userId
            );

            // Create notification for hospital and assigned admin
            const quoteWithDetails = await prisma.quote.findUnique({
                where: { id },
                include: {
                    hospital: {
                        select: {
                            id: true,
                        },
                    },
                    case: {
                        select: {
                            assignedToId: true,
                        },
                    },
                },
            });

            // Get hospital users separately
            let hospitalUserIds: string[] = [];
            if (quoteWithDetails?.hospital?.id) {
                const hospitalUsers = await prisma.hospitalUser.findMany({
                    where: { hospitalId: quoteWithDetails.hospital.id },
                    select: { userId: true },
                });
                hospitalUserIds = hospitalUsers.map((hu) => hu.userId);
            }

            // Notify hospital users
            if (hospitalUserIds.length > 0) {
                await Promise.all(
                    hospitalUserIds.map((hospitalUserId: string) =>
                        createNotification({
                            userId: hospitalUserId,
                            type: 'QUOTE',
                            title: 'Quote Rejected',
                            message: `Quote #${id.slice(0, 8)} has been rejected by the patient${reason ? `: ${reason}` : ''}`,
                            link: `/hospital/quotes/${id}`,
                            priority: 'NORMAL',
                            category: 'QUOTE_UPDATE',
                            metadata: {
                                quoteId: id,
                                caseId: quote.caseId,
                                action: 'rejected',
                                reason,
                            },
                        }).catch((err) => console.error('Error creating notification:', err))
                    )
                );
            }

            // Notify assigned admin if exists
            if (quoteWithDetails?.case?.assignedToId) {
                await createNotification({
                    userId: quoteWithDetails.case.assignedToId,
                    type: 'QUOTE',
                    title: 'Quote Rejected',
                    message: `Quote #${id.slice(0, 8)} has been rejected by the patient${reason ? `: ${reason}` : ''}`,
                    link: `/admin/cases/${quote.caseId}`,
                    priority: 'NORMAL',
                    category: 'QUOTE_UPDATE',
                    metadata: {
                        quoteId: id,
                        caseId: quote.caseId,
                        action: 'rejected',
                        reason,
                    },
                }).catch((err) => console.error('Error creating notification:', err));
            }

            return res.json({ quote: updatedQuote });
        } catch (error) {
            console.error('Error rejecting quote:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
