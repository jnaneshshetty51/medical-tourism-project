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

        // Check if payment has a valid Razorpay gateway ID
        if (!payment.gatewayId) {
            return NextResponse.json(
                { error: 'Cannot process refund: Payment gateway ID not found' },
                { status: 400 }
            );
        }

        // Create refund request in database first
        const refund = await prisma.refund.create({
            data: {
                paymentId,
                amount: refundAmount,
                reason,
                status: 'PENDING',
            },
        });

        try {
            // Create refund in Razorpay
            const { razorpay } = await import('@/lib/razorpay');
            
            const refundAmountInPaise = Math.round(refundAmount * 100);
            
            const razorpayRefund = await razorpay.refunds.create({
                payment_id: payment.gatewayId,
                amount: refundAmountInPaise,
                notes: {
                    reason: reason,
                    refundId: refund.id,
                    paymentId: payment.id,
                },
            });

            // Update refund with Razorpay refund ID
            const updatedRefund = await prisma.refund.update({
                where: { id: refund.id },
                data: {
                    gatewayRefundId: razorpayRefund.id,
                    status: razorpayRefund.status === 'processed' ? 'PROCESSED' : 'PENDING',
                },
            });

            return NextResponse.json({
                success: true,
                refund: updatedRefund,
                message: razorpayRefund.status === 'processed' 
                    ? 'Refund processed successfully. It will be credited to your account within 5-7 business days.'
                    : 'Refund request submitted successfully. It will be processed shortly.',
            });
        } catch (razorpayError: any) {
            // If Razorpay refund fails, keep the refund request in PENDING status
            // Admin can manually process it later
            console.error('Razorpay refund error:', razorpayError);
            
            // Update refund with error information
            await prisma.refund.update({
                where: { id: refund.id },
                data: {
                    status: 'PENDING',
                    reason: `${reason} (Razorpay error: ${razorpayError.message})`,
                },
            });

            // In production, you might want to notify admins about the failure
            return NextResponse.json({
                success: true,
                refund,
                message: 'Refund request created. Our team will review and process it manually.',
                warning: 'Automatic refund processing failed. Please contact support if urgent.',
            }, { status: 207 }); // 207 Multi-Status
        }
    } catch (error: any) {
        console.error('Error creating refund request:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

