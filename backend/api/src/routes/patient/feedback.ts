import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, updateCaseStatus } from '@medical-tourism-project/shared-utilities';

const router = Router();

// POST /api/patient/post-treatment/feedback
router.post(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { caseId, ratingHospital, ratingService, comment, wouldRecommend = true, consentToPublish = false } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!caseId || !ratingHospital || !ratingService) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            if (ratingHospital < 1 || ratingHospital > 5 || ratingService < 1 || ratingService > 5) {
                return res.status(400).json({ error: 'Ratings must be between 1 and 5' });
            }

            const caseRecord = await prisma.case.findFirst({
                where: { id: caseId, patientId: userId },
            });

            if (!caseRecord) {
                return res.status(404).json({ error: 'Case not found' });
            }

            const review = await prisma.caseReview.upsert({
                where: { caseId },
                create: {
                    caseId,
                    ratingHospital,
                    ratingService,
                    comment,
                    wouldRecommend,
                    consentToPublish,
                    isPublic: consentToPublish,
                },
                update: {
                    ratingHospital,
                    ratingService,
                    comment,
                    wouldRecommend,
                    consentToPublish,
                    isPublic: consentToPublish,
                },
                include: {
                    case: {
                        select: {
                            id: true,
                            treatmentType: true,
                            destinationCity: true,
                        },
                    },
                },
            });

            // Automatically close the case upon feedback submission
            await updateCaseStatus(caseId, 'CLOSED', userId);

            return res.status(201).json({ review });
        } catch (error) {
            console.error('Error submitting feedback:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
