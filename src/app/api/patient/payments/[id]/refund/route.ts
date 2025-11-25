import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { id: paymentId } = await params;
        const body = await request.json();
        const { reason, amount } = body;

        if (!reason) {
            return NextResponse.json(
                { error: 'Refund reason is required' },
                { status: 400 }
            );
        }

        // Fetch payment
        const payment = await prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                case: true,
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

        if (payment.status !== 'SUCCESS') {
            return NextResponse.json(
                { error: 'Only successful payments can be refunded' },
                { status: 400 }
            );
        }

        // Check if refund already exists
        const existingRefund = await prisma.refund.findFirst({
            where: {
                paymentId,
                status: {
                    in: ['PENDING', 'PROCESSED'],
                },
            },
        });

        if (existingRefund) {
            return NextResponse.json(
                { error: 'Refund request already exists for this payment' },
                { status: 400 }
            );
        }

        // Calculate refund amount (support partial refunds)
        const refundAmount = amount ? parseFloat(amount) : payment.amount;

        if (refundAmount > payment.amount) {
            return NextResponse.json(
                { error: 'Refund amount cannot exceed payment amount' },
                { status: 400 }
            );
        }

        // Create refund request
        const refund = await prisma.refund.create({
            data: {
                paymentId,
                amount: refundAmount,
                reason,
                status: 'PENDING',
            },
        });

        // TODO: In production, integrate with Razorpay refund API
        // For now, just create the refund request for admin review

        return NextResponse.json({
            success: true,
            refund,
            message: 'Refund request submitted successfully. Our team will review and process it.',
        });
    } catch (error: any) {
        console.error('Error creating refund request:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

