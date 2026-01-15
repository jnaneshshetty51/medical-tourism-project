import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/surveys/:id
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const survey = await prisma.survey.findFirst({
                where: {
                    id,
                    patientId: userId,
                },
                include: {
                    template: {
                        select: {
                            id: true,
                            name: true,
                            description: true,
                            surveyType: true,
                            hasNPS: true,
                            npsQuestion: true,
                        },
                    },
                    case: {
                        select: {
                            id: true,
                            treatmentType: true,
                        },
                    },
                    hospital: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    responses: {
                        select: {
                            id: true,
                            questionId: true,
                            questionText: true,
                            questionType: true,
                            answer: true,
                            npsScore: true,
                            ratingScore: true,
                        },
                    },
                },
            });

            if (!survey) {
                return res.status(404).json({
                    error: 'Survey not found',
                });
            }

            return res.json({
                survey: {
                    ...survey,
                    questions: JSON.parse(survey.questions || '[]'),
                },
            });
        } catch (error) {
            console.error('Error fetching survey:', error);
            return res.status(500).json({ error: 'Failed to fetch survey' });
        }
    }
);

export default router;
