import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/notifications
router.get(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const read = req.query.read as string | null;
            const priority = req.query.priority as string | null;
            const category = req.query.category as string | null;
            const type = req.query.type as string | null;

            const where: any = {
                userId,
            };

            if (read !== null && read !== '') {
                where.read = read === 'true';
            }
            if (priority) where.priority = priority;
            if (category) where.category = category;
            if (type) where.type = type;

            const notifications = await prisma.notification.findMany({
                where,
                orderBy: [
                    { read: 'asc' },
                    { createdAt: 'desc' },
                ],
                take: 100,
            });

            return res.json({ notifications });
        } catch (error) {
            console.error('Error fetching notifications:', error);
            return res.status(500).json({ error: 'Failed to fetch notifications' });
        }
    }
);

// PATCH /api/hospital/notifications - Mark notifications as read
router.patch(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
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
                    userId,
                },
                data: { read: read !== undefined ? read : true },
            });

            return res.json({ success: true });
        } catch (error) {
            console.error('Error updating notifications:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
