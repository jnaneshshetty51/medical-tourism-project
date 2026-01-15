import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET /api/patient/settings
 * Get patient settings including notification preferences and privacy settings
 */
export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = session.user.id;

        // Get user with notification preferences
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                twoFactorEnabled: true,
                preferredLanguage: true,
                notificationPreference: true,
            },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Get or create notification preferences
        let notificationPreference = user.notificationPreference;
        if (!notificationPreference) {
            notificationPreference = await prisma.notificationPreference.create({
                data: {
                    userId: userId,
                    emailEnabled: true,
                    pushEnabled: true,
                    smsEnabled: false,
                    inAppEnabled: true,
                },
            });
        }

        // Legacy notification preferences from User.notificationPreferences JSON field (if exists)
        let legacyPreferences = {};
        const userWithLegacy = await prisma.user.findUnique({
            where: { id: userId },
            select: { notificationPreferences: true },
        });
        if (userWithLegacy?.notificationPreferences) {
            try {
                legacyPreferences = JSON.parse(userWithLegacy.notificationPreferences) || {};
            } catch {
                // Ignore parse errors
            }
        }

        // Build settings object
        const settings = {
            notificationPreferences: {
                // Channel preferences
                email: notificationPreference.emailEnabled,
                sms: notificationPreference.smsEnabled,
                push: notificationPreference.pushEnabled,
                inApp: notificationPreference.inAppEnabled,
                // Event-specific preferences
                caseUpdates: notificationPreference.caseAssignment ?? true,
                quotes: notificationPreference.quoteAccepted ?? true,
                quoteRejected: notificationPreference.quoteRejected ?? true,
                messages: notificationPreference.urgentMessage ?? true,
                payments: notificationPreference.paymentReceived ?? true,
                documents: notificationPreference.documentUploaded ?? true,
                appointments: notificationPreference.appointmentReminder ?? true,
                tasks: notificationPreference.taskDue ?? true,
                // Digest preferences
                dailyDigest: notificationPreference.dailyDigest ?? false,
                weeklyDigest: notificationPreference.weeklyDigest ?? false,
                digestTime: notificationPreference.digestTime,
                // Quiet hours
                quietHoursEnabled: notificationPreference.quietHoursEnabled ?? false,
                quietHoursStart: notificationPreference.quietHoursStart,
                quietHoursEnd: notificationPreference.quietHoursEnd,
            },
            privacy: {
                // Profile visibility
                profileVisible: true, // Default to visible
                shareMedicalHistory: false, // Default to private
                shareContactInfo: false, // Default to private
                shareWithHospitals: false, // Default to private
                shareWithDoctors: false, // Default to private
                allowDataAnalytics: true, // Default to allow (anonymized)
                showInDirectory: false, // Default to hidden
            },
            language: user.preferredLanguage || 'en',
            twoFactorEnabled: user.twoFactorEnabled || false,
        };

        return NextResponse.json({ settings });
    } catch (error) {
        console.error('Error fetching patient settings:', error);
        return NextResponse.json(
            { error: 'Failed to fetch settings' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/patient/settings
 * Update patient settings
 */
export async function PUT(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const userId = session.user.id;
        const body = await request.json();

        // Update notification preferences
        if (body.notificationPreferences) {
            const prefs = body.notificationPreferences;
            
            // Get or create notification preference
            const existing = await prisma.notificationPreference.findUnique({
                where: { userId },
            });

            const preferenceData: any = {
                emailEnabled: prefs.email ?? undefined,
                smsEnabled: prefs.sms ?? undefined,
                pushEnabled: prefs.push ?? undefined,
                inAppEnabled: prefs.inApp ?? undefined,
                caseAssignment: prefs.caseUpdates ?? undefined,
                quoteAccepted: prefs.quotes ?? undefined,
                quoteRejected: prefs.quoteRejected ?? undefined,
                urgentMessage: prefs.messages ?? undefined,
                paymentReceived: prefs.payments ?? undefined,
                documentUploaded: prefs.documents ?? undefined,
                appointmentReminder: prefs.appointments ?? undefined,
                taskDue: prefs.tasks ?? undefined,
                dailyDigest: prefs.dailyDigest ?? undefined,
                weeklyDigest: prefs.weeklyDigest ?? undefined,
                digestTime: prefs.digestTime ?? undefined,
                quietHoursEnabled: prefs.quietHoursEnabled ?? undefined,
                quietHoursStart: prefs.quietHoursStart ?? undefined,
                quietHoursEnd: prefs.quietHoursEnd ?? undefined,
            };

            // Remove undefined values
            Object.keys(preferenceData).forEach((key) => {
                if (preferenceData[key] === undefined) {
                    delete preferenceData[key];
                }
            });

            if (existing) {
                await prisma.notificationPreference.update({
                    where: { userId },
                    data: preferenceData,
                });
            } else {
                await prisma.notificationPreference.create({
                    data: {
                        userId,
                        ...preferenceData,
                    },
                });
            }
        }

        // Update user preferences
        const userUpdates: any = {};
        if (body.language !== undefined) {
            userUpdates.preferredLanguage = body.language;
        }
        if (body.twoFactorEnabled !== undefined) {
            userUpdates.twoFactorEnabled = body.twoFactorEnabled;
        }

        if (Object.keys(userUpdates).length > 0) {
            await prisma.user.update({
                where: { id: userId },
                data: userUpdates,
            });
        }

        // Privacy settings are stored in notificationPreferences JSON for now
        // In a production system, you might want a separate PrivacySettings model
        if (body.privacy) {
            const user = await prisma.user.findUnique({
                where: { id: userId },
                select: { notificationPreferences: true },
            });

            let privacySettings = {};
            try {
                privacySettings = user?.notificationPreferences
                    ? JSON.parse(user.notificationPreferences)
                    : {};
            } catch {
                privacySettings = {};
            }

            privacySettings = {
                ...privacySettings,
                privacy: body.privacy,
            };

            await prisma.user.update({
                where: { id: userId },
                data: {
                    notificationPreferences: JSON.stringify(privacySettings),
                },
            });
        }

        return NextResponse.json({ success: true, message: 'Settings updated successfully' });
    } catch (error) {
        console.error('Error updating patient settings:', error);
        return NextResponse.json(
            { error: 'Failed to update settings' },
            { status: 500 }
        );
    }
}
