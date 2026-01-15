import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/dashboard/next-actions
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

            // Fetch patient cases with all related data
            const cases = await prisma.case.findMany({
                where: {
                    patientId: userId,
                },
                include: {
                    quotes: {
                        where: {
                            moderationStatus: 'APPROVED',
                        },
                    },
                    payments: true,
                    medicalOpinions: {
                        where: {
                            status: 'SHARED_WITH_PATIENT',
                        },
                    },
                    travelPlan: true,
                    travelCoordination: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });

            // Simple action detection (can be enhanced with detectPatientNextActions utility if available)
            const actions: any[] = [];

            // Check for pending quotes
            const pendingQuotes = cases.filter((c) =>
                c.quotes.some((q) => q.status === 'PENDING')
            );
            if (pendingQuotes.length > 0) {
                actions.push({
                    id: 'review-quotes',
                    type: 'REVIEW_QUOTES',
                    priority: 'high',
                    title: `${pendingQuotes.length} Quote${pendingQuotes.length !== 1 ? 's' : ''} to Review`,
                    description: 'Review and accept quotes for your treatment',
                    count: pendingQuotes.length,
                    url: '/patient/quotes',
                });
            }

            // Check for pending payments
            const pendingPayments = cases.filter((c) =>
                c.payments.some((p) => p.status === 'PENDING')
            );
            if (pendingPayments.length > 0) {
                actions.push({
                    id: 'make-payments',
                    type: 'MAKE_PAYMENTS',
                    priority: 'high',
                    title: `${pendingPayments.length} Payment${pendingPayments.length !== 1 ? 's' : ''} Pending`,
                    description: 'Complete pending payments',
                    count: pendingPayments.length,
                    url: '/patient/payments',
                });
            }

            // Check for pending document requests
            const documentRequests = await prisma.documentRequest.findMany({
                where: {
                    caseId: { in: cases.map((c) => c.id) },
                    status: 'PENDING',
                },
            });
            if (documentRequests.length > 0) {
                actions.push({
                    id: 'upload-documents',
                    type: 'UPLOAD_DOCUMENTS',
                    priority: 'medium',
                    title: `${documentRequests.length} Document Request${documentRequests.length !== 1 ? 's' : ''}`,
                    description: 'Upload requested documents',
                    count: documentRequests.length,
                    url: '/patient/documents',
                });
            }

            return res.json({ actions });
        } catch (error) {
            console.error('Error fetching next actions:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
