import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// PUT /api/hospital/finance/payments/[id] - Update payment
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const data = await request.json();

    const { status, notes, reconciledAt } = data;

    const updates: any = {};

    if (status) {
      updates.status = status;
      if (status === 'PAID' && !updates.paidDate) {
        updates.paidDate = new Date();
      }
    }

    if (notes !== undefined) updates.notes = notes;

    if (reconciledAt) {
      updates.reconciledAt = new Date();
      updates.reconciledBy = session.user.id;
    }

    const payment = await prisma.payment.update({
      where: { id },
      data: updates,
      include: {
        case: {
          include: {
            patient: true,
          },
        },
      },
    });

    return NextResponse.json({ payment });
  } catch (error) {
    console.error('Error updating payment:', error);
    return NextResponse.json({ error: 'Failed to update payment' }, { status: 500 });
  }
}

