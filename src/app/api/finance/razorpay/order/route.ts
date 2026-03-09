import { NextResponse } from 'next/server';
import { razorpay } from '@/lib/razorpay';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { checkRateLimit, getRateLimitKey, rateLimitExceededResponse } from '@/lib/rateLimit';

export async function POST(req: Request) {
    // Rate limit: 10 requests per IP per 60 seconds
    const rateLimitKey = getRateLimitKey(req, 'razorpay:order');
    const rateLimit = checkRateLimit(rateLimitKey, { limit: 10, windowSeconds: 60 });
    if (!rateLimit.allowed) {
        return rateLimitExceededResponse(rateLimit.resetAt);
    }

    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { amount, currency = 'USD', receipt, notes, caseId } = body;

        const options = {
            amount: Math.round(amount * 100), // amount in smallest currency unit
            currency,
            receipt,
            notes,
        };

        const order = await razorpay.orders.create(options);

        // Create a pending payment record
        await prisma.payment.create({
            data: {
                caseId,
                amount: amount,
                currency,
                status: 'PENDING',
                gatewayId: order.id,
                description: notes?.description || 'Payment',
                type: notes?.type || 'general',
                label: notes?.label || 'Payment',
            },
        });

        return NextResponse.json(order);
    } catch (error) {
        console.error('Razorpay Order Error:', error);
        return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }
}
