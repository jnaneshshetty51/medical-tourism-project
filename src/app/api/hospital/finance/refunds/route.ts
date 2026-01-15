import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// POST /api/hospital/finance/refunds - Process refund
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { paymentId, refundAmount, refundReason } = data;

    if (!paymentId || !refundAmount || !refundReason) {
      return NextResponse.json(
        { error: 'Payment ID, refund amount, and reason are required' },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    if (payment.amount < refundAmount) {
      return NextResponse.json(
        { error: 'Refund amount cannot exceed payment amount' },
        { status: 400 }
      );
    }

    // Update payment with refund details
    const updatedPayment = await prisma.payment.update({
      where: { id: paymentId },
      data: {
        refundAmount,
        refundReason,
        refundDate: new Date(),
        refundedBy: session.user.id,
        status:
          refundAmount === payment.amount
            ? 'REFUNDED'
            : 'PARTIALLY_REFUNDED',
      },
      include: {
        case: {
          include: {
            patient: true,
          },
        },
      },
    });

    // Create notification for patient
    await prisma.notification.create({
      data: {
        userId: updatedPayment.case.patientId,
        type: 'PAYMENT',
        title: '💰 Refund Processed',
        message: `A refund of ${refundAmount} has been processed for your payment`,
        link: `/patient/payments`,
        priority: 'HIGH',
        category: 'PAYMENT',
      },
    });

    return NextResponse.json({ payment: updatedPayment }, { status: 201 });
  } catch (error) {
    console.error('Error processing refund:', error);
    return NextResponse.json({ error: 'Failed to process refund' }, { status: 500 });
  }
}

