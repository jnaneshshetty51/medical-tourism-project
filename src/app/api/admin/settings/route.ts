import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isSuperAdmin } from '@/lib/admin-utils';

// In a real app, you'd store settings in a database
// For now, we'll use a simple in-memory store (you should replace this with a database)
let settingsStore: Record<string, any> = {
    platformName: 'AstraVeda Admin',
    supportEmail: 'support@astraveda.com',
    supportPhone: '',
    companyAddress: '',
    enable2FA: false,
    sessionTimeout: '30',
    emailNotifications: true,
    smsNotifications: false,
};

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isSuperAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        return NextResponse.json({ settings: settingsStore });
    } catch (error) {
        console.error('Error fetching settings:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function PUT(request: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isSuperAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const {
            platformName,
            supportEmail,
            supportPhone,
            companyAddress,
            enable2FA,
            sessionTimeout,
            emailNotifications,
            smsNotifications,
        } = body;

        // Update settings
        if (platformName !== undefined) settingsStore.platformName = platformName;
        if (supportEmail !== undefined) settingsStore.supportEmail = supportEmail;
        if (supportPhone !== undefined) settingsStore.supportPhone = supportPhone;
        if (companyAddress !== undefined) settingsStore.companyAddress = companyAddress;
        if (enable2FA !== undefined) settingsStore.enable2FA = enable2FA;
        if (sessionTimeout !== undefined) settingsStore.sessionTimeout = sessionTimeout;
        if (emailNotifications !== undefined) settingsStore.emailNotifications = emailNotifications;
        if (smsNotifications !== undefined) settingsStore.smsNotifications = smsNotifications;

        // In a real app, save to database here
        // await prisma.settings.update({ ... });

        return NextResponse.json({ settings: settingsStore });
    } catch (error) {
        console.error('Error updating settings:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

