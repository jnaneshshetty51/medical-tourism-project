import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/surveys
router.get(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const status = req.query.status as string | undefined;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const where: any = {
                patientId: userId,
            };

            if (status === 'pending') {
                where.responses = { none: {} };
            } else if (status === 'completed') {
                where.responses = { some: {} };
            }

            const surveys = await prisma.survey.findMany({
                where,
                include: {
                    template: {
                        select: {
                            id: true,
                            name: true,
                            description: true,
                            surveyType: true,
                            hasNPS: true,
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
                            answer: true,
                            npsScore: true,
                            ratingScore: true,
                        },
                    },
                },
                orderBy: { sentAt: 'desc' },
            });

            // Parse questions JSON for each survey
            const surveysWithParsedQuestions = surveys.map((survey) => ({
                ...survey,
                questions: JSON.parse(survey.questions || '[]'),
            }));

            return res.json({
                surveys: surveysWithParsedQuestions,
            });
        } catch (error) {
            console.error('Error fetching surveys:', error);
            return res.status(500).json({ error: 'Failed to fetch surveys' });
        }
    }
);

// POST /api/patient/surveys
router.post(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { surveyId, responses } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!surveyId || !Array.isArray(responses)) {
                return res.status(400).json({
                    error: 'Invalid request body',
                });
            }

            // Verify survey belongs to patient
            const survey = await prisma.survey.findFirst({
                where: {
                    id: surveyId,
                    patientId: userId,
                },
                include: {
                    template: true,
                },
            });

            if (!survey) {
                return res.status(404).json({
                    error: 'Survey not found',
                });
            }

            // Check if already responded
            const existingResponse = await prisma.surveyResponse.findFirst({
                where: { surveyId },
            });

            if (existingResponse) {
                return res.status(400).json({
                    error: 'Survey already responded',
                });
            }

            // Parse questions to get question details
            const questions = JSON.parse(survey.questions || '[]');

            // Create responses
            const responsePromises = responses.map((response: any) => {
                const question = questions.find((q: any) => q.id === response.questionId);
                if (!question) return null;

                let npsScore = null;
                let npsCategory = null;
                let ratingScore = null;

                if (question.type === 'NPS' && typeof response.answer === 'number') {
                    npsScore = response.answer;
                    if (npsScore >= 9) npsCategory = 'PROMOTER';
                    else if (npsScore >= 7) npsCategory = 'PASSIVE';
                    else npsCategory = 'DETRACTOR';
                }

                if (question.type === 'RATING' && typeof response.answer === 'number') {
                    ratingScore = response.answer;
                }

                return prisma.surveyResponse.create({
                    data: {
                        surveyId,
                        questionId: response.questionId,
                        questionText: question.question,
                        questionType: question.type,
                        answer:
                            typeof response.answer === 'object'
                                ? JSON.stringify(response.answer)
                                : String(response.answer),
                        npsScore,
                        npsCategory,
                        ratingScore,
                    },
                });
            });

            await Promise.all(responsePromises.filter(Boolean));

            // Update survey respondedAt
            await prisma.survey.update({
                where: { id: surveyId },
                data: { respondedAt: new Date() },
            });

            // Create NPS record if applicable
            const npsResponse = responses.find((r: any) => {
                const question = questions.find((q: any) => q.id === r.questionId);
                return question?.type === 'NPS';
            });

            if (npsResponse && survey.template.hasNPS && survey.hospitalId) {
                const npsScore = parseInt(npsResponse.answer);
                const now = new Date();
                await prisma.nPSRecord.upsert({
                    where: {
                        hospitalId_month_year_treatmentType: {
                            hospitalId: survey.hospitalId,
                            month: now.getMonth() + 1,
                            year: now.getFullYear(),
                            treatmentType: null as any,
                        },
                    },
                    update: {
                        totalResponses: { increment: 1 },
                        promoters: npsScore >= 9 ? { increment: 1 } : undefined,
                        passives: npsScore >= 7 && npsScore <= 8 ? { increment: 1 } : undefined,
                        detractors: npsScore <= 6 ? { increment: 1 } : undefined,
                    },
                    create: {
                        hospitalId: survey.hospitalId,
                        month: now.getMonth() + 1,
                        year: now.getFullYear(),
                        totalResponses: 1,
                        promoters: npsScore >= 9 ? 1 : 0,
                        passives: npsScore >= 7 && npsScore <= 8 ? 1 : 0,
                        detractors: npsScore <= 6 ? 1 : 0,
                        npsScore: npsScore >= 9 ? 100 : npsScore >= 7 ? 0 : -100,
                    },
                });
            }

            return res.json({ success: true });
        } catch (error) {
            console.error('Error submitting survey:', error);
            return res.status(500).json({ error: 'Failed to submit survey' });
        }
    }
);

export default router;
