import { Router, Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/social-proof/trust-badges
 * Get trust badges for social proof
 */
router.get('/trust-badges', async (req: AuthenticatedRequest, res: Response) => {
    try {
        const resourceType = (req.query.resourceType as string) || 'GLOBAL';
        const resourceId = req.query.resourceId as string | undefined;

        const badges = await prisma.trustBadge.findMany({
            where: {
                isActive: true,
                OR: [
                    { resourceType: 'GLOBAL' },
                    ...(resourceType && resourceId
                        ? [
                              {
                                  resourceType,
                                  resourceId,
                              },
                          ]
                        : []),
                ],
            },
            orderBy: {
                displayOrder: 'asc',
            },
        });

        res.json(badges);
    } catch (error: any) {
        console.error('Error fetching trust badges:', error);
        res.status(500).json({ error: 'Failed to fetch trust badges' });
    }
});

export default router;
