import { Router, Response } from 'express';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/notifications
router.get('/', authenticate, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const limit = parseInt((req.query.limit as string) || '50');
        const unreadOnly = req.query.unreadOnly === 'true';

        const where: any = {
            userId,
        };

        if (unreadOnly) {
            where.read = false;
        }

        const [notifications, unreadCount] = await Promise.all([
            prisma.notification.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                take: limit,
            }),
            prisma.notification.count({
                where: {
                    userId,
                    read: false,
                },
            }),
        ]);

        return res.json({
            notifications,
            unreadCount,
        });
    } catch (error) {
        console.error('Error fetching notifications:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

// PATCH /api/notifications - Mark notifications as read
router.patch('/', authenticate, async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        const { notificationIds, read } = req.body;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        if (!notificationIds || !Array.isArray(notificationIds)) {
            return res.status(400).json({ error: 'notificationIds array required' });
        }

        await prisma.notification.updateMany({
            where: {
                id: { in: notificationIds },
                userId, // Ensure user can only update their own notifications
            },
            data: { read: read !== undefined ? read : true },
        });

        return res.json({ success: true });
    } catch (error) {
        console.error('Error updating notifications:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
