import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/cases/:id/timeline
router.get(
    '/:id/timeline',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            const caseRecord = await prisma.case.findFirst({
                where: {
                    id: caseId,
                    hospitalAssignments: {
                        some: { hospitalId: hospitalUser.hospitalId },
                    },
                },
            });

            if (!caseRecord) {
                return res.status(404).json({ error: 'Case not found' });
            }

            const milestones = await prisma.patientJourneyMilestone.findMany({
                where: { caseId },
                orderBy: { displayOrder: 'asc' },
            });

            const now = new Date();
            const milestonesData = milestones.map((m) => {
                let isDelayed = false;
                let delayDays = 0;

                if (m.expectedDate && m.status !== 'COMPLETED' && m.status !== 'SKIPPED') {
                    const expected = new Date(m.expectedDate);
                    const actualOrNow = m.actualDate ? new Date(m.actualDate) : now;

                    if (actualOrNow > expected) {
                        isDelayed = true;
                        delayDays = Math.floor(
                            (actualOrNow.getTime() - expected.getTime()) / (1000 * 60 * 60 * 24)
                        );
                    }
                }

                return {
                    ...m,
                    isDelayed,
                    delayDays,
                    dependsOn: m.dependsOn ? JSON.parse(m.dependsOn as string) : [],
                    nextActions: m.nextActions ? JSON.parse(m.nextActions as string) : [],
                    metadata: m.metadata ? JSON.parse(m.metadata as string) : null,
                };
            });

            const completedCount = milestonesData.filter((m) => m.status === 'COMPLETED').length;
            const totalCount = milestonesData.length;
            const overallProgress =
                totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

            const criticalPath = milestonesData.filter((m) => m.isCritical);

            const firstMilestone = milestonesData[0];
            const lastMilestone = milestonesData[milestonesData.length - 1];

            let expectedDuration = 0;
            let actualDuration = 0;

            if (firstMilestone?.expectedDate && lastMilestone?.expectedDate) {
                expectedDuration = Math.floor(
                    (new Date(lastMilestone.expectedDate).getTime() -
                        new Date(firstMilestone.expectedDate).getTime()) /
                        (1000 * 60 * 60 * 24)
                );
            }

            if (firstMilestone?.actualDate) {
                const endDate = lastMilestone?.actualDate
                    ? new Date(lastMilestone.actualDate)
                    : now;
                actualDuration = Math.floor(
                    (endDate.getTime() - new Date(firstMilestone.actualDate).getTime()) /
                        (1000 * 60 * 60 * 24)
                );
            }

            const pendingMilestones = milestonesData.filter((m) => m.status === 'PENDING');
            const nextMilestone = pendingMilestones[0];

            return res.json({
                milestones: milestonesData,
                summary: {
                    totalMilestones: totalCount,
                    completedMilestones: completedCount,
                    overallProgress,
                    expectedDuration,
                    actualDuration,
                    isDelayed: actualDuration > expectedDuration,
                    delayDays: Math.max(0, actualDuration - expectedDuration),
                },
                criticalPath,
                nextMilestone,
            });
        } catch (error: any) {
            console.error('Error fetching timeline:', error);
            return res.status(500).json({ error: 'Failed to fetch timeline' });
        }
    }
);

// POST /api/hospital/cases/:id/timeline
router.post(
    '/:id/timeline',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;
            const {
                name,
                description,
                category,
                expectedDate,
                isCritical,
                assignedTo,
                dependsOn,
                displayOrder,
                color,
                icon,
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

            if (!name || !category) {
                return res.status(400).json({
                    error: 'Name and category are required',
                });
            }

            const milestone = await prisma.patientJourneyMilestone.create({
                data: {
                    caseId,
                    name,
                    description,
                    category,
                    expectedDate: expectedDate ? new Date(expectedDate) : null,
                    isCritical: isCritical || false,
                    assignedTo,
                    dependsOn: dependsOn ? JSON.stringify(dependsOn) : null,
                    displayOrder: displayOrder || 0,
                    color,
                    icon,
                    createdBy: userId,
                },
            });

            return res.status(201).json({ milestone });
        } catch (error: any) {
            console.error('Error creating milestone:', error);
            return res.status(500).json({ error: 'Failed to create milestone' });
        }
    }
);

export default router;
