import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/doctor/notifications
router.get(
    '/',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const limit = parseInt((req.query.limit as string) || '50');
            const unreadOnly = req.query.unreadOnly === 'true';
            const read = req.query.read === 'true' ? true : req.query.read === 'false' ? false : undefined;

            const where: any = {
                userId,
            };

            if (unreadOnly) {
                where.read = false;
            } else if (read !== undefined) {
                where.read = read;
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
            console.error('Error fetching doctor notifications:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// PUT/PATCH /api/doctor/notifications/:id/read
const markNotificationAsRead = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const userId = req.user?.id;
        const { id } = req.params;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Verify notification belongs to user
        const notification = await prisma.notification.findFirst({
            where: {
                id,
                userId,
            },
        });

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        await prisma.notification.update({
            where: { id },
            data: { read: true },
        });

        return res.json({ success: true });
    } catch (error) {
        console.error('Error marking notification as read:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

router.put('/:id/read', authenticate, requireRole(ROLES.DOCTOR), markNotificationAsRead);
router.patch('/:id/read', authenticate, requireRole(ROLES.DOCTOR), markNotificationAsRead);

// PUT /api/doctor/notifications/read-all
router.put(
    '/read-all',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            await prisma.notification.updateMany({
                where: {
                    userId,
                    read: false,
                },
                data: { read: true },
            });

            return res.json({ success: true });
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// POST /api/doctor/notifications/register-device
router.post(
    '/register-device',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { token, deviceId, platform } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!token || !deviceId || !platform) {
                return res.status(400).json({ error: 'Token, deviceId, and platform are required' });
            }

            // Store device token using PushNotificationDevice model
            const existingDevice = await prisma.pushNotificationDevice.findFirst({
                where: {
                    userId,
                    deviceId,
                },
            });

            if (existingDevice) {
                // Update existing device
                await prisma.pushNotificationDevice.update({
                    where: { id: existingDevice.id },
                    data: {
                        token,
                        platform,
                        isActive: true,
                        lastUsedAt: new Date(),
                        updatedAt: new Date(),
                    },
                });
            } else {
                // Create new device registration
                await prisma.pushNotificationDevice.create({
                    data: {
                        userId,
                        token,
                        deviceId,
                        platform,
                        isActive: true,
                        lastUsedAt: new Date(),
                    },
                });
            }

            return res.json({ success: true });
        } catch (error) {
            console.error('Error registering device:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// POST /api/doctor/notifications/unregister-device
router.post(
    '/unregister-device',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { token } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!token) {
                return res.status(400).json({ error: 'Token is required' });
            }

            // Delete device registration
            await prisma.pushNotificationDevice.deleteMany({
                where: {
                    userId,
                    token,
                },
            });

            return res.json({ success: true });
        } catch (error) {
            console.error('Error unregistering device:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
