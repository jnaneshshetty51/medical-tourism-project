import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/quality/metrics
router.get(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const treatmentType = req.query.treatmentType as string | undefined;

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

            if (treatmentType) where.treatmentType = treatmentType;

            const metrics = await prisma.qualityMetric.findMany({
                where,
                orderBy: { periodStart: 'desc' },
            });

            // Calculate overall metrics
            const totalCases = metrics.reduce((sum, m) => sum + m.totalCases, 0);
            const totalSuccessful = metrics.reduce((sum, m) => sum + m.successfulCases, 0);
            const overallSuccessRate = totalCases > 0 ? (totalSuccessful / totalCases) * 100 : 0;

            const avgSatisfaction =
                metrics.length > 0
                    ? metrics.reduce((sum, m) => sum + m.satisfactionScore, 0) / metrics.length
                    : 0;

            const avgRecovery =
                metrics.length > 0
                    ? metrics.reduce((sum, m) => sum + m.averageRecoveryDays, 0) / metrics.length
                    : 0;

            const totalComplications = metrics.reduce((sum, m) => sum + m.complicationCount, 0);
            const overallComplicationRate =
                totalCases > 0 ? (totalComplications / totalCases) * 100 : 0;

            return res.json({
                metrics,
                summary: {
                    totalCases,
                    overallSuccessRate,
                    avgSatisfaction,
                    avgRecovery,
                    overallComplicationRate,
                },
            });
        } catch (error) {
            console.error('Error fetching metrics:', error);
            return res.status(500).json({ error: 'Failed to fetch metrics' });
        }
    }
);

// POST /api/hospital/quality/metrics
router.post(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const {
                treatmentType,
                totalCases,
                successfulCases,
                satisfactionScore,
                reviewCount,
                averageRecoveryDays,
                complicationCount,
                minorComplications,
                majorComplications,
                readmissionCount,
                periodStart,
                periodEnd,
                isPublic,
            } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            if (!treatmentType || totalCases === undefined || !periodStart || !periodEnd) {
                return res.status(400).json({
                    error: 'Treatment type, total cases, and period are required',
                });
            }

            // Calculate rates
            const successRate = totalCases > 0 ? ((successfulCases || 0) / totalCases) * 100 : 0;
            const complicationRate =
                totalCases > 0 ? ((complicationCount || 0) / totalCases) * 100 : 0;
            const readmissionRate =
                totalCases > 0 ? ((readmissionCount || 0) / totalCases) * 100 : 0;

            const metric = await prisma.qualityMetric.create({
                data: {
                    hospitalId: hospitalUser.hospitalId,
                    treatmentType,
                    totalCases,
                    successfulCases: successfulCases || 0,
                    successRate,
                    satisfactionScore: satisfactionScore || 0,
                    reviewCount: reviewCount || 0,
                    averageRecoveryDays: averageRecoveryDays || 0,
                    complicationCount: complicationCount || 0,
                    complicationRate,
                    minorComplications: minorComplications || 0,
                    majorComplications: majorComplications || 0,
                    readmissionCount: readmissionCount || 0,
                    readmissionRate,
                    periodStart: new Date(periodStart),
                    periodEnd: new Date(periodEnd),
                    isPublic: isPublic !== false,
                },
            });

            return res.status(201).json({ metric });
        } catch (error) {
            console.error('Error creating metric:', error);
            return res.status(500).json({ error: 'Failed to create metric' });
        }
    }
);

export default router;
