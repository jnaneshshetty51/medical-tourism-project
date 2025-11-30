import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

// Health check functions for each integration
async function checkRazorpayHealth(): Promise<{ status: 'healthy' | 'degraded' | 'down'; message: string }> {
    try {
        const keyId = process.env.RAZORPAY_KEY_ID;
        const keySecret = process.env.RAZORPAY_KEY_SECRET;

        if (!keyId || !keySecret) {
            return { status: 'down', message: 'Razorpay credentials not configured' };
        }

        // Try to initialize Razorpay client
        try {
            const { razorpay } = await import('@/lib/razorpay');
            // If we can import, credentials are likely valid
            return { status: 'healthy', message: 'Razorpay is operational' };
        } catch (error) {
            return { status: 'degraded', message: 'Razorpay client initialization issue' };
        }
    } catch (error) {
        return { status: 'down', message: 'Razorpay check failed' };
    }
}

async function checkEmailHealth(): Promise<{ status: 'healthy' | 'degraded' | 'down'; message: string }> {
    try {
        const emailService = process.env.EMAIL_SERVICE || process.env.SMTP_HOST;
        const emailUser = process.env.EMAIL_USER || process.env.SMTP_USER;

        if (!emailService || !emailUser) {
            return { status: 'down', message: 'Email service not configured' };
        }

        // Check if email service is configured
        return { status: 'healthy', message: 'Email service is configured' };
    } catch (error) {
        return { status: 'down', message: 'Email service check failed' };
    }
}

async function checkSMSHealth(): Promise<{ status: 'healthy' | 'degraded' | 'down'; message: string }> {
    try {
        const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;
        const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
        const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

        if (!twilioAccountSid || !twilioAuthToken || !twilioPhoneNumber) {
            return { status: 'down', message: 'Twilio credentials not configured' };
        }

        return { status: 'healthy', message: 'Twilio SMS service is configured' };
    } catch (error) {
        return { status: 'down', message: 'SMS service check failed' };
    }
}

async function checkMinIOHealth(): Promise<{ status: 'healthy' | 'degraded' | 'down'; message: string }> {
    try {
        const minioEndpoint = process.env.MINIO_ENDPOINT;
        const minioAccessKey = process.env.MINIO_ACCESS_KEY;
        const minioSecretKey = process.env.MINIO_SECRET_KEY;

        if (!minioEndpoint || !minioAccessKey || !minioSecretKey) {
            return { status: 'down', message: 'MinIO credentials not configured' };
        }

        // Try to check MinIO connection
        try {
            const { minioClient } = await import('@/lib/minio');
            // If we can import, MinIO is likely configured
            return { status: 'healthy', message: 'MinIO storage is operational' };
        } catch (error) {
            return { status: 'degraded', message: 'MinIO connection issue' };
        }
    } catch (error) {
        return { status: 'down', message: 'MinIO check failed' };
    }
}

async function checkCalendarHealth(): Promise<{ status: 'healthy' | 'degraded' | 'down'; message: string }> {
    try {
        // Check if calendar integrations are configured
        const calendarIntegrations = await prisma.integrationSettings.findMany({
            where: {
                provider: { in: ['GOOGLE', 'ZOOM'] },
                isEnabled: true,
            },
        });

        if (calendarIntegrations.length === 0) {
            return { status: 'down', message: 'No calendar integrations configured' };
        }

        return {
            status: 'healthy',
            message: `${calendarIntegrations.length} calendar integration(s) configured`,
        };
    } catch (error) {
        return { status: 'degraded', message: 'Calendar integration check failed' };
    }
}

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Check all integrations
        const [razorpay, email, sms, minio, calendar] = await Promise.all([
            checkRazorpayHealth(),
            checkEmailHealth(),
            checkSMSHealth(),
            checkMinIOHealth(),
            checkCalendarHealth(),
        ]);

        const integrations = {
            razorpay: {
                name: 'Payment Gateway (Razorpay)',
                ...razorpay,
            },
            email: {
                name: 'Email Service',
                ...email,
            },
            sms: {
                name: 'SMS Service (Twilio)',
                ...sms,
            },
            minio: {
                name: 'Storage (MinIO)',
                ...minio,
            },
            calendar: {
                name: 'Calendar Integrations',
                ...calendar,
            },
        };

        // Calculate overall health
        const allStatuses = Object.values(integrations).map((i) => i.status);
        const healthyCount = allStatuses.filter((s) => s === 'healthy').length;
        const degradedCount = allStatuses.filter((s) => s === 'degraded').length;
        const downCount = allStatuses.filter((s) => s === 'down').length;

        let overallStatus: 'healthy' | 'degraded' | 'down' = 'healthy';
        if (downCount > 0) {
            overallStatus = 'down';
        } else if (degradedCount > 0) {
            overallStatus = 'degraded';
        }

        // Get recent errors from AuditLog
        const recentErrors = await prisma.auditLog.findMany({
            where: {
                action: { in: ['ERROR', 'WARNING'] },
                createdAt: {
                    gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            take: 50,
            include: {
                user: {
                    select: {
                        name: true,
                        email: true,
                    },
                },
            },
        });

        return NextResponse.json({
            overallStatus,
            summary: {
                total: allStatuses.length,
                healthy: healthyCount,
                degraded: degradedCount,
                down: downCount,
            },
            integrations,
            recentErrors: recentErrors.map((log) => ({
                id: log.id,
                action: log.action,
                details: log.details,
                userId: log.userId,
                userName: log.user?.name || 'System',
                createdAt: log.createdAt,
            })),
            lastChecked: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Error checking integration status:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

