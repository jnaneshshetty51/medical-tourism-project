import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, requireHospitalSession } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/settings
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

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
                include: {
                    hospital: {
                        include: {
                            destination: true,
                        },
                    },
                },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            return res.json({ hospital: hospitalUser.hospital });
        } catch (error) {
            console.error('Error fetching settings:', error);
            return res.status(500).json({ error: 'Failed to fetch settings' });
        }
    }
);

// PATCH /api/hospital/settings
router.patch(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalContext = await requireHospitalSession(userId);
            const hospitalId = hospitalContext.hospitalId;

            const {
                name,
                overview,
                tagline,
                city,
                type,
                websiteUrl,
                accreditations,
                specialties,
                bedCount,
            } = req.body;

            const hospital = await prisma.hospital.update({
                where: { id: hospitalId },
                data: {
                    ...(name && { name }),
                    ...(overview && { overview }),
                    ...(tagline && { tagline }),
                    ...(city && { city }),
                    ...(type && { type }),
                    ...(websiteUrl && { websiteUrl }),
                    ...(accreditations && { accreditations }),
                    ...(specialties && { specialties }),
                    ...(bedCount !== undefined && { bedCount }),
                },
            });

            return res.json({ hospital, success: true });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error updating settings:', error);
            return res.status(500).json({ error: 'Failed to update settings' });
        }
    }
);

// GET /api/hospital/settings/notifications
router.get(
    '/notifications',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get or create notification preferences
            let preferences = await prisma.notificationPreference.findUnique({
                where: { userId },
            });

            if (!preferences) {
                // Create default preferences
                preferences = await prisma.notificationPreference.create({
                    data: { userId },
                });
            }

            return res.json({ preferences });
        } catch (error) {
            console.error('Error fetching notification preferences:', error);
            return res.status(500).json({ error: 'Failed to fetch notification preferences' });
        }
    }
);

// PATCH /api/hospital/settings/notifications
router.patch(
    '/notifications',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const {
                emailEnabled,
                pushEnabled,
                smsEnabled,
                inAppEnabled,
                caseAssignment,
                quoteAccepted,
                quoteRejected,
                paymentReceived,
                documentUploaded,
                urgentMessage,
                slaBreach,
                appointmentReminder,
                leadActivity,
                taskDue,
                dailyDigest,
                weeklyDigest,
                digestTime,
                quietHoursEnabled,
                quietHoursStart,
                quietHoursEnd,
                soundEnabled,
            } = req.body;

            // Get or create preferences
            let preferences = await prisma.notificationPreference.findUnique({
                where: { userId },
            });

            if (!preferences) {
                preferences = await prisma.notificationPreference.create({
                    data: { userId },
                });
            }

            // Update preferences
            const updatedPreferences = await prisma.notificationPreference.update({
                where: { userId },
                data: {
                    ...(emailEnabled !== undefined && { emailEnabled }),
                    ...(pushEnabled !== undefined && { pushEnabled }),
                    ...(smsEnabled !== undefined && { smsEnabled }),
                    ...(inAppEnabled !== undefined && { inAppEnabled }),
                    ...(caseAssignment !== undefined && { caseAssignment }),
                    ...(quoteAccepted !== undefined && { quoteAccepted }),
                    ...(quoteRejected !== undefined && { quoteRejected }),
                    ...(paymentReceived !== undefined && { paymentReceived }),
                    ...(documentUploaded !== undefined && { documentUploaded }),
                    ...(urgentMessage !== undefined && { urgentMessage }),
                    ...(slaBreach !== undefined && { slaBreach }),
                    ...(appointmentReminder !== undefined && { appointmentReminder }),
                    ...(leadActivity !== undefined && { leadActivity }),
                    ...(taskDue !== undefined && { taskDue }),
                    ...(dailyDigest !== undefined && { dailyDigest }),
                    ...(weeklyDigest !== undefined && { weeklyDigest }),
                    ...(digestTime !== undefined && { digestTime }),
                    ...(quietHoursEnabled !== undefined && { quietHoursEnabled }),
                    ...(quietHoursStart !== undefined && { quietHoursStart }),
                    ...(quietHoursEnd !== undefined && { quietHoursEnd }),
                    ...(soundEnabled !== undefined && { soundEnabled }),
                },
            });

            return res.json({ preferences: updatedPreferences, success: true });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error updating notification preferences:', error);
            return res.status(500).json({ error: 'Failed to update notification preferences' });
        }
    }
);

export default router;
