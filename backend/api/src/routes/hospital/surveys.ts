import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, createNotification } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/surveys
router.get(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const status = req.query.status as string | undefined;
            const caseId = req.query.caseId as string | undefined;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            const where: any = {
                hospitalId: hospitalUser.hospitalId,
            };

            if (status) where.status = status;
            if (caseId) where.caseId = caseId;

            const surveys = await prisma.survey.findMany({
                where,
                include: {
                    template: true,
                    case: {
                        include: {
                            patient: {
                                select: {
                                    name: true,
                                    email: true,
                                },
                            },
                        },
                    },
                    responses: true,
                },
                orderBy: { createdAt: 'desc' },
            });

            // Parse JSON fields
            const surveysWithParsed = surveys.map((survey) => ({
                ...survey,
                questions: survey.questions ? JSON.parse(survey.questions) : [],
            }));

            // Calculate summary
            const totalSent = surveys.filter((s) => s.status === 'SENT' || s.status === 'COMPLETED').length;
            const totalCompleted = surveys.filter((s) => s.status === 'COMPLETED').length;
            const responseRate = totalSent > 0 ? (totalCompleted / totalSent) * 100 : 0;

            return res.json({
                surveys: surveysWithParsed,
                summary: {
                    total: surveys.length,
                    sent: totalSent,
                    completed: totalCompleted,
                    responseRate: responseRate.toFixed(1),
                },
            });
        } catch (error) {
            console.error('Error fetching surveys:', error);
            return res.status(500).json({ error: 'Failed to fetch surveys' });
        }
    }
);

// POST /api/hospital/surveys
router.post(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { templateId, caseId, patientId, sendNow } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!templateId || !patientId) {
                return res.status(400).json({
                    error: 'Template ID and patient ID are required',
                });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            const template = await prisma.surveyTemplate.findUnique({
                where: { id: templateId },
            });

            if (!template) {
                return res.status(404).json({ error: 'Template not found' });
            }

            // Generate unique survey token
            const surveyToken = `survey-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

            // Set expiry (30 days from now)
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 30);

            const survey = await prisma.survey.create({
                data: {
                    templateId,
                    hospitalId: hospitalUser.hospitalId,
                    caseId,
                    patientId,
                    surveyType: template.surveyType,
                    questions: template.questions, // Snapshot
                    surveyToken,
                    expiresAt,
                    status: sendNow ? 'SENT' : 'PENDING',
                    sentAt: sendNow ? new Date() : null,
                    sentVia: sendNow ? template.deliveryMethod : null,
                },
                include: {
                    case: {
                        include: {
                            patient: true,
                        },
                    },
                },
            });

            // Update template stats
            await prisma.surveyTemplate.update({
                where: { id: templateId },
                data: {
                    sentCount: { increment: 1 },
                },
            });

            // Send notification to patient
            if (sendNow) {
                await createNotification({
                    userId: patientId,
                    type: 'SURVEY',
                    title: '📋 Survey Request',
                    message: 'We would love your feedback on your experience',
                    link: `/patient/surveys/${survey.surveyToken}`,
                    priority: 'NORMAL',
                    category: 'SURVEY',
                    metadata: {
                        surveyId: survey.id,
                        templateId,
                        caseId: survey.caseId,
                    },
                }).catch((err) => console.error('Error creating notification:', err));
            }

            return res.status(201).json({ survey });
        } catch (error) {
            console.error('Error creating survey:', error);
            return res.status(500).json({ error: 'Failed to create survey' });
        }
    }
);

export default router;
