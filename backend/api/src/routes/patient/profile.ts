import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';
import bcrypt from 'bcryptjs';

const router = Router();

// GET /api/patient/profile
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

            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    dateOfBirth: true,
                    gender: true,
                    country: true,
                    city: true,
                    address: true,
                    emergencyContact: true,
                    emergencyPhone: true,
                    twoFactorEnabled: true,
                    profileCompleted: true,
                    notificationPreferences: true,
                    preferredLanguage: true,
                    patientProfile: {
                        select: {
                            age: true,
                            medicalHistory: true,
                        },
                    },
                    notificationPreference: true,
                },
            });

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            return res.json({ user });
        } catch (error) {
            console.error('Error fetching profile:', error);
            return res.status(500).json({ error: 'Failed to fetch profile' });
        }
    }
);

// PATCH /api/patient/profile
router.patch(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const {
                name,
                phone,
                dateOfBirth,
                gender,
                country,
                city,
                address,
                emergencyContact,
                emergencyPhone,
                preferredLanguage,
                notificationPreferences,
                password,
                currentPassword,
            } = req.body;

            const updateData: any = {};

            if (name !== undefined) updateData.name = name;
            if (phone !== undefined) updateData.phone = phone;
            if (dateOfBirth !== undefined) updateData.dateOfBirth = dateOfBirth;
            if (gender !== undefined) updateData.gender = gender;
            if (country !== undefined) updateData.country = country;
            if (city !== undefined) updateData.city = city;
            if (address !== undefined) updateData.address = address;
            if (emergencyContact !== undefined) updateData.emergencyContact = emergencyContact;
            if (emergencyPhone !== undefined) updateData.emergencyPhone = emergencyPhone;
            if (preferredLanguage !== undefined) updateData.preferredLanguage = preferredLanguage;
            if (notificationPreferences !== undefined)
                updateData.notificationPreferences =
                    typeof notificationPreferences === 'string'
                        ? notificationPreferences
                        : JSON.stringify(notificationPreferences);

            // Handle password change
            if (password && currentPassword) {
                const user = await prisma.user.findUnique({
                    where: { id: userId },
                    select: { password: true },
                });

                if (!user || !user.password) {
                    return res.status(400).json({ error: 'Current password not set' });
                }

                const isValid = await bcrypt.compare(currentPassword, user.password);
                if (!isValid) {
                    return res.status(400).json({ error: 'Current password is incorrect' });
                }

                updateData.password = await bcrypt.hash(password, 10);
            }

            const updatedUser = await prisma.user.update({
                where: { id: userId },
                data: updateData,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    country: true,
                    city: true,
                },
            });

            return res.json({ user: updatedUser });
        } catch (error) {
            console.error('Error updating profile:', error);
            return res.status(500).json({ error: 'Failed to update profile' });
        }
    }
);

export default router;
