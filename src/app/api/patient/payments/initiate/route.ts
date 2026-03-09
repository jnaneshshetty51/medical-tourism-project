import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import crypto from 'crypto';
import { checkRateLimit, getRateLimitKey, rateLimitExceededResponse } from '@/lib/rateLimit';

export async function POST(req: Request) {
    // Rate limit: 10 requests per IP per 60 seconds
    const rateLimitKey = getRateLimitKey(req, 'payment:initiate');
    const rateLimit = checkRateLimit(rateLimitKey, { limit: 10, windowSeconds: 60 });
    if (!rateLimit.allowed) {
        return rateLimitExceededResponse(rateLimit.resetAt);
    }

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

        // Validate Razorpay configuration
        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            console.error('Razorpay credentials not configured');
            return NextResponse.json(
                { error: 'Payment gateway not configured. Please contact support.' },
                { status: 500 }
            );
        }

        // Validate amount
        if (amountInPaise < 100) { // Minimum amount for Razorpay is 100 paise (1 INR)
            return NextResponse.json(
                { error: 'Payment amount is too small. Minimum amount is 1.00' },
                { status: 400 }
            );
        }

        // Create Razorpay order
        const { razorpay } = await import('@/lib/razorpay');
        let razorpayOrder;
        try {
            razorpayOrder = await razorpay.orders.create({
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
        } catch (razorpayError: any) {
            console.error('Razorpay order creation failed:', razorpayError);
            
            // Update payment status to failed if order creation fails
            await prisma.payment.update({
                where: { id: paymentId },
                data: {
                    status: 'FAILED',
                },
            });

            return NextResponse.json(
                { 
                    error: 'Failed to initialize payment gateway',
                    details: process.env.NODE_ENV === 'development' ? razorpayError.message : undefined,
                },
                { status: 500 }
            );
        }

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
            name: user?.name || 'AstraVeda Global Care Patient',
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

