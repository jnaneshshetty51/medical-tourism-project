import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyApiRouteAccess, isDoctorRole, Role } from '@/lib/rbac';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET /api/doctor/settings
 * Get doctor settings
 */
export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get notification preferences
        const preferences = await prisma.notificationPreference.findUnique({
            where: { userId: session.user.id },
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
                    userId: session.user.id,
                    emailEnabled: defaultSettings.emailNotifications,
                    pushEnabled: defaultSettings.pushNotifications,
                    smsEnabled: defaultSettings.smsNotifications,
                    inAppEnabled: true,
                },
            });

            return NextResponse.json({ settings: defaultSettings });
        }

        // Get user's preferred language
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { preferredLanguage: true },
        });

        const settings = {
            emailNotifications: preferences.emailEnabled ?? defaultSettings.emailNotifications,
            pushNotifications: preferences.pushEnabled ?? defaultSettings.pushNotifications,
            smsNotifications: preferences.smsEnabled ?? defaultSettings.smsNotifications,
            caseAssignment: preferences.caseAssignment ?? defaultSettings.caseAssignment,
            opinionRequested: preferences.opinionRequested ?? defaultSettings.opinionRequested,
            caseUpdated: preferences.caseUpdated ?? defaultSettings.caseUpdated,
            preferredLanguage: user?.preferredLanguage || defaultSettings.preferredLanguage,
        };

        return NextResponse.json({ settings });
    } catch (error) {
        console.error('Error fetching doctor settings:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * PATCH /api/doctor/settings
 * Update doctor settings
 */
export async function PATCH(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        const accessCheck = verifyApiRouteAccess('/api/doctor', session);
        if (!accessCheck.allowed) {
            return accessCheck.error!;
        }

        if (!isDoctorRole(session?.user?.role as Role)) {
            return NextResponse.json(
                { error: 'Forbidden - Doctor access required' },
                { status: 403 }
            );
        }

        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            emailNotifications,
            pushNotifications,
            smsNotifications,
            caseAssignment,
            opinionRequested,
            caseUpdated,
            preferredLanguage,
        } = body;

        // Get or create notification preferences
        let preferences = await prisma.notificationPreference.findUnique({
            where: { userId: session.user.id },
        });

        if (!preferences) {
            preferences = await prisma.notificationPreference.create({
                data: {
                    userId: session.user.id,
                    emailEnabled: emailNotifications ?? true,
                    pushEnabled: pushNotifications ?? true,
                    smsEnabled: smsNotifications ?? false,
                    inAppEnabled: true,
                    caseAssignment: caseAssignment ?? true,
                    opinionRequested: opinionRequested ?? true,
                    caseUpdated: caseUpdated ?? true,
                },
            });
        } else {
            preferences = await prisma.notificationPreference.update({
                where: { userId: session.user.id },
                data: {
                    emailEnabled: emailNotifications,
                    pushEnabled: pushNotifications,
                    smsEnabled: smsNotifications,
                    caseAssignment,
                    ...(typeof opinionRequested === 'boolean' && { opinionRequested }),
                    ...(typeof caseUpdated === 'boolean' && { caseUpdated }),
                },
            });
        }

        // Update user's preferred language if provided
        if (preferredLanguage) {
            await prisma.user.update({
                where: { id: session.user.id },
                data: { preferredLanguage },
            });
        }

        return NextResponse.json({
            success: true,
            settings: {
                emailNotifications: preferences.emailEnabled,
                pushNotifications: preferences.pushEnabled,
                smsNotifications: preferences.smsEnabled,
                caseAssignment: preferences.caseAssignment,
                opinionRequested: preferences.opinionRequested,
                caseUpdated: preferences.caseUpdated,
                preferredLanguage: preferredLanguage || 'en',
            },
        });
    } catch (error) {
        console.error('Error updating doctor settings:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
