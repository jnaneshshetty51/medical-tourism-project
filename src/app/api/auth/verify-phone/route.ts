import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { checkRateLimit, getRateLimitKey, rateLimitExceededResponse } from '@/lib/rateLimit';
import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const verifySid = process.env.TWILIO_VERIFY_SERVICE_SID;

function getVerifyClient() {
    if (!accountSid || !authToken || !verifySid) return null;
    return twilio(accountSid, authToken);
}

/**
 * POST /api/auth/verify-phone
 * Body: { action: 'send' | 'check', phoneNumber: string, code?: string }
 */
export async function POST(request: Request) {
    const ip = getRateLimitKey(request);
    const rateLimitResult = checkRateLimit(ip, 5, 15 * 60 * 1000);
    if (!rateLimitResult.allowed) {
        return rateLimitExceededResponse(rateLimitResult.retryAfter!);
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action, phoneNumber, code } = await request.json();

    if (!phoneNumber) {
        return NextResponse.json({ error: 'Phone number is required' }, { status: 400 });
    }

    const client = getVerifyClient();

    if (action === 'send') {
        if (!client) {
            // Development mock — always succeed
            console.log(`[Mock] SMS OTP send request to ${phoneNumber}`);
            return NextResponse.json({ success: true, message: 'Verification code sent (mock mode)' });
        }

        try {
            await client.verify.v2.services(verifySid!).verifications.create({
                to: phoneNumber,
                channel: 'sms',
            });
            return NextResponse.json({ success: true, message: 'Verification code sent' });
        } catch (error: any) {
            console.error('[Twilio Verify] Send error:', error);
            return NextResponse.json(
                { error: error.message ?? 'Failed to send verification code' },
                { status: 500 }
            );
        }
    }

    if (action === 'check') {
        if (!code) {
            return NextResponse.json({ error: 'Verification code is required' }, { status: 400 });
        }

        if (!client) {
            // Development mock — accept code '123456'
            const verified = code === '123456';
            if (!verified) {
                return NextResponse.json({ error: 'Invalid verification code' }, { status: 400 });
            }
            return NextResponse.json({ success: true, verified: true });
        }

        try {
            const result = await client.verify.v2.services(verifySid!).verificationChecks.create({
                to: phoneNumber,
                code,
            });

            if (result.status !== 'approved') {
                return NextResponse.json({ error: 'Invalid or expired code' }, { status: 400 });
            }

            return NextResponse.json({ success: true, verified: true });
        } catch (error: any) {
            console.error('[Twilio Verify] Check error:', error);
            return NextResponse.json(
                { error: error.message ?? 'Failed to verify code' },
                { status: 500 }
            );
        }
    }

    return NextResponse.json({ error: 'Invalid action. Use "send" or "check"' }, { status: 400 });
}
