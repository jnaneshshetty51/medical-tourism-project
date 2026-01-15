import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/notifications
router.get(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const read = req.query.read as string | null;
            const type = req.query.type as string | null;
            const limit = parseInt((req.query.limit as string) || '50');
            const offset = parseInt((req.query.offset as string) || '0');

            const where: any = {
                userId,
            };

            if (read !== null && read !== undefined) {
                where.read = read === 'true';
            }

            if (type) {
                where.type = type;
            }

            const [notifications, total, unreadCount] = await Promise.all([
                prisma.notification.findMany({
                    where,
                    orderBy: { createdAt: 'desc' },
                    take: limit,
                    skip: offset,
                }),
                prisma.notification.count({ where }),
                prisma.notification.count({
                    where: {
                        userId,
                        read: false,
                    },
                }),
            ]);

            return res.json({
                notifications,
                total,
                unreadCount,
                hasMore: offset + notifications.length < total,
            });
        } catch (error) {
            console.error('Error fetching notifications:', error);
            return res.status(500).json({ error: 'Failed to fetch notifications' });
        }
    }
);

// PATCH /api/patient/notifications - Mark notifications as read/unread
router.patch(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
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
