import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isSuperAdmin } from '@/lib/admin-utils';

// In a real app, you'd store settings in a database
// For now, we'll use a simple in-memory store (you should replace this with a database)
let settingsStore: Record<string, any> = {
    platformName: 'AstraVeda Global Care Admin',
    supportEmail: 'support@astraveda.com',
    supportPhone: '',
    companyAddress: '',
    enable2FA: false,
    sessionTimeout: '30',
    emailNotifications: true,
    smsNotifications: false,
    maintenanceMode: false,
    allowRegistration: true,
    requireEmailVerification: true,
    passwordMinLength: '8',
    maxLoginAttempts: '5',
    lockoutDuration: '30',
    apiRateLimit: '100',
    enableAuditLog: true,
    dataRetentionDays: '365',
    backupFrequency: 'daily',
    enableAnalytics: true,
    enableErrorTracking: true,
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
        
        // Update all provided settings
        Object.keys(body).forEach((key) => {
            if (body[key] !== undefined) {
                settingsStore[key] = body[key];
            }
        });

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

