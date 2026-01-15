import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/social-proof/activity-feed
 * Get recent activity events for social proof
 */
router.get('/activity-feed', async (req: AuthenticatedRequest, res: Response) => {
    try {
        const limit = parseInt(req.query.limit as string || '10');
        const resourceType = req.query.resourceType as string | undefined;
        const resourceId = req.query.resourceId as string | undefined;

        // Get recent activity events
        const activities = await prisma.activityEvent.findMany({
            where: {
                isPublic: true,
                ...(resourceType ? { resourceType } : {}),
                ...(resourceId ? { resourceId } : {}),
                OR: [
                    { expiresAt: null },
                    { expiresAt: { gte: new Date() } },
                ],
            },
            orderBy: [
                { priority: 'desc' },
                { createdAt: 'desc' },
            ],
            take: limit,
        });

        // If not enough activities, generate some recent ones from cases
        if (activities.length < limit) {
            const recentCases = await prisma.case.findMany({
                where: {
                    createdAt: {
                        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
                    },
                },
                include: {
                    patient: {
                        select: {
                            name: true,
                            country: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
                take: limit - activities.length,
            });

            const generatedActivities = recentCases.map((c) => {
                const firstName = c.patient.name?.split(' ')[0] || 'Someone';
                const country = c.patient.country || 'Unknown';

                return {
                    id: c.id,
                    eventType: 'BOOKING',
                    displayName: `${firstName} from ${country}`,
                    userCountry: country,
                    description: c.treatmentType ? `just requested a quote for ${c.treatmentType}` : 'just contacted us',
                    createdAt: c.createdAt,
                    resourceType: 'TREATMENT',
                    resourceId: c.treatmentType,
                    resourceName: c.treatmentType,
                };
            });

            return res.json([...activities, ...generatedActivities]);
        }

        res.json(activities);
    } catch (error: any) {
        console.error('Error fetching activity feed:', error);
        res.status(500).json({ error: 'Failed to fetch activity feed' });
    }
});

/**
 * POST /api/social-proof/activity-feed
 * Create a new activity event
 */
router.post('/activity-feed', async (req: AuthenticatedRequest, res: Response) => {
    try {
        const {
            eventType,
            resourceType,
            resourceId,
            resourceName,
            displayName,
            userCountry,
            description,
            priority = 0,
            expiresInHours = 24,
        } = req.body;

        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + expiresInHours);

        const activity = await prisma.activityEvent.create({
            data: {
                eventType,
                resourceType,
                resourceId,
                resourceName,
                displayName,
                userCountry,
                description,
                priority,
                expiresAt,
                isPublic: true,
            },
        });

        res.json(activity);
    } catch (error: any) {
        console.error('Error creating activity event:', error);
        res.status(500).json({ error: 'Failed to create activity event' });
    }
});

export default router;
