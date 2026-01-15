import { NextResponse } from 'next/server';
import { razorpay } from '@/lib/razorpay';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    // Check for admin role ideally
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { paymentId, amount, reason } = body;

        const payment = await prisma.payment.findUnique({
            where: { id: paymentId },
        });

        if (!payment || !payment.gatewayId) {
            return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
        }

        // Initiate refund with Razorpay
        const refund = await razorpay.payments.refund(payment.gatewayId, {
            amount: Math.round(amount * 100), // amount in smallest unit
            notes: { reason },
        });

        // Record refund in DB
        await prisma.refund.create({
            data: {
                paymentId,
                amount,
                reason,
                status: 'PROCESSED',
                gatewayRefundId: refund.id,
            },
        });

        return NextResponse.json(refund);
    } catch (error) {
        console.error('Refund Error:', error);
        return NextResponse.json({ error: 'Refund failed' }, { status: 500 });
    }
}
