import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/social-proof/metrics
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
    try {
        const resourceType = req.query.resourceType as string | undefined;
        const resourceId = req.query.resourceId as string | undefined;

        // Calculate real-time metrics
        const now = new Date();
        const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const last1Hour = new Date(now.getTime() - 60 * 60 * 1000);

        // Count active viewers in last 5 minutes (approximate)
        const last5Minutes = new Date(now.getTime() - 5 * 60 * 1000);

        let viewersQuery: any = {
            viewedAt: {
                gte: last5Minutes,
            },
        };

        if (resourceId && resourceType) {
            viewersQuery = {
                ...viewersQuery,
                pageType: resourceType,
                resourceId: resourceId,
            };
        }

        const activeViewers = await prisma.pageView.groupBy({
            by: ['sessionId'],
            where: viewersQuery,
            _count: true,
        });

        // Count bookings in last 24 hours
        const bookings24h = await prisma.case.count({
            where: {
                createdAt: {
                    gte: last24Hours,
                },
                ...(resourceType === 'TREATMENT' && resourceId
                    ? {
                          treatmentType: resourceId,
                      }
                    : {}),
            },
        });

        // Count quote requests in last hour
        const quotesLastHour = await prisma.quote.count({
            where: {
                createdAt: {
                    gte: last1Hour,
                },
            },
        });

        // Calculate success rate (completed cases vs total)
        const totalCases = await prisma.case.count();
        const completedCases = await prisma.case.count({
            where: {
                status: 'CLOSED',
            },
        });
        const successRate = totalCases > 0 ? Math.round((completedCases / totalCases) * 100) : 0;

        // Get total patients served
        const totalPatients = await prisma.case.count({
            where: {
                status: {
                    in: ['CLOSED', 'IN_PROGRESS'],
                },
            },
        });

        return res.json({
            activeViewers: activeViewers.length,
            bookings24h,
            quotesLastHour,
            successRate,
            totalPatients,
            lastUpdated: now.toISOString(),
        });
    } catch (error) {
        console.error('Error fetching social proof metrics:', error);
        return res.status(500).json({ error: 'Failed to fetch metrics' });
    }
});

export default router;
