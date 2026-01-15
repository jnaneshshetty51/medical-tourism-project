import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, requireHospitalSession } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/profile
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

            // Get hospital user membership
            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
                include: {
                    hospital: {
                        select: {
                            id: true,
                            name: true,
                            city: true,
                            type: true,
                            logo: true,
                        },
                    },
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phone: true,
                            image: true,
                            country: true,
                            city: true,
                            address: true,
                            notificationPreferences: true,
                            createdAt: true,
                        },
                    },
                },
            });

            if (!hospitalUser) {
                return res.status(403).json({ error: 'Hospital membership not found' });
            }

            return res.json({
                profile: {
                    user: hospitalUser.user,
                    hospital: hospitalUser.hospital,
                    role: hospitalUser.role,
                },
            });
        } catch (error) {
            console.error('Error fetching hospital profile:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// PUT /api/hospital/profile
router.put(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { name, phone, country, city, address, image, notificationPreferences } =
                req.body;

            // Update user profile
            const updatedUser = await prisma.user.update({
                where: { id: userId },
                data: {
                    ...(name !== undefined && { name }),
                    ...(phone !== undefined && { phone }),
                    ...(country !== undefined && { country }),
                    ...(city !== undefined && { city }),
                    ...(address !== undefined && { address }),
                    ...(image !== undefined && { image }),
                    ...(notificationPreferences !== undefined && {
                        notificationPreferences:
                            typeof notificationPreferences === 'string'
                                ? notificationPreferences
                                : JSON.stringify(notificationPreferences),
                    }),
                },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    image: true,
                    country: true,
                    city: true,
                    address: true,
                    notificationPreferences: true,
                },
            });

            return res.json({ user: updatedUser });
        } catch (error) {
            console.error('Error updating hospital profile:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
