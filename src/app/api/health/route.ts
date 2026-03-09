import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET() {
    const checks: Record<string, { status: string; latencyMs?: number; error?: string }> = {};

    // Database check
    const dbStart = Date.now();
    try {
        await prisma.$queryRaw`SELECT 1`;
        checks.database = { status: 'ok', latencyMs: Date.now() - dbStart };
    } catch (error: any) {
        checks.database = { status: 'error', error: error.message };
    }

    // Email service check
    checks.email = {
        status: process.env.RESEND_API_KEY ? 'configured' : 'not_configured',
    };

    // SMS check
    checks.sms = {
        status: process.env.TWILIO_ACCOUNT_SID ? 'configured' : 'not_configured',
    };

    // Storage check
    checks.storage = {
        status: process.env.AWS_S3_BUCKET_DOCUMENTS ? 'configured' : 'not_configured',
    };

    // Payments check
    checks.payments = {
        status: process.env.RAZORPAY_KEY_ID ? 'configured' : 'not_configured',
    };

    const allOk = checks.database.status === 'ok';
    const status = allOk ? 200 : 503;

    return NextResponse.json(
        {
            status: allOk ? 'ok' : 'degraded',
            timestamp: new Date().toISOString(),
            version: process.env.npm_package_version || '1.0.0',
            environment: process.env.NODE_ENV || 'development',
            checks,
        },
        { status }
    );
}
