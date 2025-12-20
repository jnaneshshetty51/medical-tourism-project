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

        if (!session || !session.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { status, reason, notes, amount } = body;

        if (!['PROCESSED', 'REJECTED'].includes(status)) {
            return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
        }

        const refund = await prisma.refund.findUnique({
            where: { id },
        });

        if (!refund) {
            return NextResponse.json({ error: 'Refund not found' }, { status: 404 });
        }

        if (refund.status !== 'PENDING') {
            return NextResponse.json({ error: 'Refund is already processed' }, { status: 400 });
        }

        // Logic to update refund status
        const updateData: any = {
            status: status,
            processedBy: session.user.id,
            notes: notes ? (refund.notes ? `${refund.notes}\n${notes}` : notes) : refund.notes,
        };

        if (status === 'REJECTED') {
            updateData.rejectionReason = reason;
        } else if (status === 'PROCESSED') {
            // If amount implies a partial refund, update type and amount
            if (amount && amount < refund.amount) {
                updateData.amount = amount;
                updateData.refundType = 'PARTIAL';
            }
            // HERE: In a real system, you would call the Payment Gateway (Razorpay/Stripe) API to trigger the refund 
        }

        const updatedRefund = await prisma.refund.update({
            where: { id },
            data: updateData,
        });

        // Also update the parent Payment record to reflect refund status
        if (status === 'PROCESSED') {
            await prisma.payment.update({
                where: { id: refund.paymentId },
                data: {
                    status: updateData.refundType === 'PARTIAL' ? 'PARTIAL_REFUNDED' : 'REFUNDED',
                    refundAmount: (refund.amount || 0) + (updateData.amount || 0), // Accumulate if multiple refunds? Simplified here
                    refundReason: reason || refund.reason,
                    refundDate: new Date(),
                    refundedBy: session.user.id,
                }
            });
        }

        return NextResponse.json({ success: true, refund: updatedRefund });
    } catch (error) {
        console.error('Error processing refund:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
