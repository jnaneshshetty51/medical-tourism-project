import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/doctor/settings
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

            // Get notification preferences
            const preferences = await prisma.notificationPreference.findUnique({
                where: { userId },
            });

            // Default settings
            const defaultSettings = {
                emailNotifications: true,
                pushNotifications: true,
                smsNotifications: false,
                caseAssignment: true,
                opinionRequested: true,
                caseUpdated: true,
                preferredLanguage: 'en',
            };

            if (!preferences) {
                // Create default preferences
                await prisma.notificationPreference.create({
                    data: {
                        userId,
                        emailEnabled: defaultSettings.emailNotifications,
                        pushEnabled: defaultSettings.pushNotifications,
                        smsEnabled: defaultSettings.smsNotifications,
                        inAppEnabled: true,
                    },
                });

                return res.json({ settings: defaultSettings });
            }

            // Get user's preferred language
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: { preferredLanguage: true },
            });

            const settings = {
                emailNotifications: preferences.emailEnabled ?? defaultSettings.emailNotifications,
                pushNotifications: preferences.pushEnabled ?? defaultSettings.pushNotifications,
                smsNotifications: preferences.smsEnabled ?? defaultSettings.smsNotifications,
                caseAssignment: preferences.caseAssignment ?? defaultSettings.caseAssignment,
                opinionRequested: preferences.caseAssignment ?? defaultSettings.opinionRequested, // Use caseAssignment for now
                caseUpdated: preferences.caseAssignment ?? defaultSettings.caseUpdated, // Use caseAssignment for now
                messageNotifications: preferences.urgentMessage ?? true, // Use urgentMessage for messages
                appointmentReminder: preferences.appointmentReminder ?? true,
                preferredLanguage: user?.preferredLanguage || defaultSettings.preferredLanguage,
            };

            return res.json({ settings });
        } catch (error) {
            console.error('Error fetching doctor settings:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// PATCH /api/doctor/settings
router.patch(
    '/',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const {
                emailNotifications,
                pushNotifications,
                smsNotifications,
                caseAssignment,
                opinionRequested,
                caseUpdated,
                messageNotifications,
                appointmentReminder,
                preferredLanguage,
            } = req.body;

            // Get or create notification preferences
            let preferences = await prisma.notificationPreference.findUnique({
                where: { userId },
            });

            if (!preferences) {
                preferences = await prisma.notificationPreference.create({
                    data: { userId },
                });
            }

            // Update notification preferences
            const updateData: any = {};
            if (emailNotifications !== undefined) updateData.emailEnabled = emailNotifications;
            if (pushNotifications !== undefined) updateData.pushEnabled = pushNotifications;
            if (smsNotifications !== undefined) updateData.smsEnabled = smsNotifications;
            if (caseAssignment !== undefined) updateData.caseAssignment = caseAssignment;
            if (messageNotifications !== undefined) updateData.urgentMessage = messageNotifications;
            if (appointmentReminder !== undefined) updateData.appointmentReminder = appointmentReminder;

            await prisma.notificationPreference.update({
                where: { userId },
                data: updateData,
            });

            // Update user's preferred language if provided
            if (preferredLanguage !== undefined) {
                await prisma.user.update({
                    where: { id: userId },
                    data: { preferredLanguage },
                });
            }

            return res.json({ success: true });
        } catch (error) {
            console.error('Error updating doctor settings:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
