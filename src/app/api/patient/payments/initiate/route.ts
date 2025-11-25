import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { razorpay } from '@/lib/razorpay';
import crypto from 'crypto';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await req.json();
        const { paymentId, method, partialAmount } = body;

        if (!paymentId) {
            return NextResponse.json(
                { error: 'Payment ID is required' },
                { status: 400 }
            );
        }

        // Fetch payment and verify ownership
        const payment = await prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                case: {
                    select: { patientId: true, treatmentType: true },
                },
            },
        });

        if (!payment) {
            return NextResponse.json(
                { error: 'Payment not found' },
                { status: 404 }
            );
        }

        if (payment.case.patientId !== session.user.id) {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            );
        }

        if (payment.status === 'SUCCESS') {
            return NextResponse.json(
                { error: 'Payment already completed' },
                { status: 400 }
            );
        }

        // Get user details for Razorpay
        const user = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { name: true, email: true, phone: true },
        });

        // Calculate amount (support partial payments)
        const amount = partialAmount ? parseFloat(partialAmount) : payment.amount;
        const amountInPaise = Math.round(amount * 100); // Razorpay uses paise (smallest currency unit)

        // Create Razorpay order
        const razorpayOrder = await razorpay.orders.create({
            amount: amountInPaise,
            currency: payment.currency === 'USD' ? 'USD' : 'INR',
            receipt: `payment_${paymentId}_${Date.now()}`,
            notes: {
                paymentId: payment.id,
                caseId: payment.caseId,
                type: payment.type,
                method: method || 'card',
            },
        });

        // Update payment with gateway order ID
        await prisma.payment.update({
            where: { id: paymentId },
            data: {
                gatewayId: razorpayOrder.id,
                description: payment.description || `Payment for ${payment.case.treatmentType}`,
            },
        });

        // Generate signature for client-side verification
        const signature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
            .update(razorpayOrder.id + '|' + razorpayOrder.amount)
            .digest('hex');

        return NextResponse.json({
            orderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            key: process.env.RAZORPAY_KEY_ID,
            name: user?.name || 'AstraVeda Patient',
            email: user?.email || '',
            contact: user?.phone || '',
            signature,
            paymentId,
        });
    } catch (error: any) {
        console.error('Error initiating payment:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

