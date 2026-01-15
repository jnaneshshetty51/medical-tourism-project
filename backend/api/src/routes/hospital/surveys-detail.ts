import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, requireHospitalSession } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/surveys/:id
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id: surveyId } = req.params;
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get hospital context
            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            const survey = await prisma.survey.findUnique({
                where: { id: surveyId },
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
                            patient: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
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
                            createdAt: true,
                        },
                        orderBy: {
                            createdAt: 'asc',
                        },
                    },
                },
            });

            if (!survey) {
                return res.status(404).json({ error: 'Survey not found' });
            }

            // Verify hospital owns this survey
            if (survey.hospitalId !== hospitalId) {
                return res.status(403).json({ error: 'Access denied' });
            }

            return res.json({
                survey: {
                    ...survey,
                    questions: survey.questions ? JSON.parse(survey.questions) : [],
                },
            });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error fetching survey:', error);
            return res.status(500).json({ error: 'Failed to fetch survey' });
        }
    }
);

export default router;
