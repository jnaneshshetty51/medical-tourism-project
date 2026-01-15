import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

        const secret = process.env.RAZORPAY_KEY_SECRET || 'test_key_secret';
        const generated_signature = crypto
            .createHmac('sha256', secret)
            .update(razorpay_order_id + '|' + razorpay_payment_id)
            .digest('hex');

        if (generated_signature === razorpay_signature) {
            // Update payment status to SUCCESS
            const payment = await prisma.payment.findFirst({
                where: { gatewayId: razorpay_order_id },
            });

            if (payment) {
                await prisma.payment.update({
                    where: { id: payment.id },
                    data: { status: 'SUCCESS' },
                });
            }

            return NextResponse.json({ status: 'success' });
        } else {
            return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
        }
    } catch (error) {
        console.error('Razorpay Verify Error:', error);
        return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
    }
}
