import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isSuperAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

type CheckStatus = 'OK' | 'WARNING' | 'ERROR';

interface SystemCheck {
    status: CheckStatus;
    details: Record<string, any>;
}

interface SystemStatusResponse {
    overall: 'READY' | 'NOT_READY' | 'WARNING';
    checks: {
        payments: SystemCheck;
        notifications: SystemCheck;
        dashboards: SystemCheck;
        testCase: SystemCheck;
    };
    lastChecked: string;
}

async function checkPaymentStatus(): Promise<SystemCheck> {
    try {
        // Check if payment keys are configured
        const stripeConfigured = !!process.env.STRIPE_SECRET_KEY;
        const razorpayConfigured = !!process.env.RAZORPAY_KEY_ID;

        const configured = stripeConfigured || razorpayConfigured;

        // Check for recent successful payment
        const lastPayment = await prisma.payment.findFirst({
            where: { status: 'COMPLETED' },
            orderBy: { createdAt: 'desc' },
            select: { createdAt: true, amount: true },
        });

        const hasRecentPayment = lastPayment &&
            (new Date().getTime() - new Date(lastPayment.createdAt).getTime()) < 7 * 24 * 60 * 60 * 1000; // 7 days

        return {
            status: configured && hasRecentPayment ? 'OK' : configured ? 'WARNING' : 'ERROR',
            details: {
                configured,
                provider: stripeConfigured ? 'Stripe' : razorpayConfigured ? 'Razorpay' : 'None',
                lastPayment: lastPayment?.createdAt || null,
                lastAmount: lastPayment?.amount || null,
            },
        };
    } catch (error) {
        return {
            status: 'ERROR',
            details: { error: 'Failed to check payment status' },
        };
    }
}

async function checkNotificationStatus(): Promise<SystemCheck> {
    try {
        // Check email configuration
        const emailConfigured = !!(
            process.env.SMTP_HOST ||
            process.env.SENDGRID_API_KEY ||
            process.env.RESEND_API_KEY
        );

        const provider = process.env.SENDGRID_API_KEY ? 'SendGrid' :
            process.env.RESEND_API_KEY ? 'Resend' :
                process.env.SMTP_HOST ? 'SMTP' : 'None';

        // Check for recent notification
        const lastNotification = await prisma.notification.findFirst({
            orderBy: { createdAt: 'desc' },
            select: { createdAt: true, title: true },
        });

        const hasRecentNotification = lastNotification &&
            (new Date().getTime() - new Date(lastNotification.createdAt).getTime()) < 24 * 60 * 60 * 1000; // 24 hours

        return {
            status: emailConfigured ? 'OK' : 'WARNING',
            details: {
                emailConfigured,
                provider,
                lastNotification: lastNotification?.createdAt || null,
                lastTitle: lastNotification?.title || null,
            },
        };
    } catch (error) {
        return {
            status: 'ERROR',
            details: { error: 'Failed to check notification status' },
        };
    }
}

async function checkDashboardStatus(): Promise<SystemCheck> {
    try {
        // Check database connection
        await prisma.$queryRaw`SELECT 1`;

        // Check for any recent cases (activity indicator)
        const recentCases = await prisma.case.count({
            where: {
                createdAt: {
                    gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
                },
            },
        });

        return {
            status: 'OK',
            details: {
                databaseResponsive: true,
                recentActivity: recentCases > 0,
                recentCaseCount: recentCases,
            },
        };
    } catch (error) {
        return {
            status: 'ERROR',
            details: {
                databaseResponsive: false,
                error: 'Database connection failed',
            },
        };
    }
}

async function checkTestCaseStatus(): Promise<SystemCheck> {
    try {
        // Find a completed case with payment and documents
        const completedCase = await prisma.case.findFirst({
            where: {
                status: { in: ['COMPLETED', 'CLOSED'] },
            },
            include: {
                _count: {
                    select: {
                        payments: true,
                        documents: true,
                        notifications: true,
                    },
                },
            },
        });

        const hasPayment = (completedCase?._count?.payments || 0) > 0;
        const hasDocuments = (completedCase?._count?.documents || 0) > 0;
        const hasNotifications = (completedCase?._count?.notifications || 0) > 0;

        const allChecks = !!completedCase && hasPayment && hasDocuments && hasNotifications;

        return {
            status: allChecks ? 'OK' : completedCase ? 'WARNING' : 'ERROR',
            details: {
                hasCompletedCase: !!completedCase,
                hasPayment,
                hasDocuments,
                hasNotifications,
                caseId: completedCase?.id || null,
            },
        };
    } catch (error) {
        return {
            status: 'ERROR',
            details: { error: 'Failed to check test case status' },
        };
    }
}

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isSuperAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Run all checks in parallel
        const [payments, notifications, dashboards, testCase] = await Promise.all([
            checkPaymentStatus(),
            checkNotificationStatus(),
            checkDashboardStatus(),
            checkTestCaseStatus(),
        ]);

        // Determine overall status
        const statuses = [payments.status, notifications.status, dashboards.status, testCase.status];
        const hasError = statuses.includes('ERROR');
        const hasWarning = statuses.includes('WARNING');

        const overall: 'READY' | 'NOT_READY' | 'WARNING' =
            hasError ? 'NOT_READY' :
                hasWarning ? 'WARNING' :
                    'READY';

        const response: SystemStatusResponse = {
            overall,
            checks: {
                payments,
                notifications,
                dashboards,
                testCase,
            },
            lastChecked: new Date().toISOString(),
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error checking system status:', error);
        return NextResponse.json(
            { error: 'Failed to check system status' },
            { status: 500 }
        );
    }
}
