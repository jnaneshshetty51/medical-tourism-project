import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/finance/payments - Get all payments for hospital
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const paymentMethod = searchParams.get('paymentMethod');

    // Get all cases for this hospital
    const hospitalCases = await prisma.case.findMany({
      where: {
        hospitalAssignments: {
          some: { hospitalId: hospitalUser.hospitalId },
        },
      },
      select: { id: true },
    });

    const caseIds = hospitalCases.map((c) => c.id);

    const where: any = {
      caseId: { in: caseIds },
    };

    if (status) where.status = status;
    if (paymentMethod) where.paymentMethod = paymentMethod;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const payments = await prisma.payment.findMany({
      where,
      include: {
        case: {
          include: {
            patient: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate aging for outstanding payments
    const now = new Date();
    const paymentsWithAging = payments.map((payment) => {
      let agingDays = 0;
      if (payment.status === 'PENDING' && payment.dueDate) {
        agingDays = Math.floor(
          (now.getTime() - new Date(payment.dueDate).getTime()) / (1000 * 60 * 60 * 24)
        );
      }

      return {
        ...payment,
        agingDays,
        isOverdue: agingDays > 0,
      };
    });

    // Calculate summary metrics
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    const paidAmount = payments
      .filter((p) => p.status === 'PAID')
      .reduce((sum, p) => sum + p.amount, 0);
    const pendingAmount = payments
      .filter((p) => p.status === 'PENDING')
      .reduce((sum, p) => sum + p.amount, 0);
    const refundedAmount = payments.reduce((sum, p) => sum + (p.refundAmount || 0), 0);

    return NextResponse.json({
      payments: paymentsWithAging,
      summary: {
        totalRevenue,
        paidAmount,
        pendingAmount,
        refundedAmount,
        totalPayments: payments.length,
        paidCount: payments.filter((p) => p.status === 'PAID').length,
        pendingCount: payments.filter((p) => p.status === 'PENDING').length,
        overdueCount: paymentsWithAging.filter((p) => p.isOverdue).length,
      },
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 });
  }
}

// POST /api/hospital/finance/payments - Record manual payment
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const {
      caseId,
      amount,
      paymentMethod,
      transactionId,
      payerName,
      payerEmail,
      notes,
    } = data;

    if (!caseId || !amount || !paymentMethod) {
      return NextResponse.json(
        { error: 'Case ID, amount, and payment method are required' },
        { status: 400 }
      );
    }

    // Generate receipt number
    const receiptNumber = `REC-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const payment = await prisma.payment.create({
      data: {
        caseId,
        amount,
        currency: 'USD',
        status: 'PAID',
        paymentMethod,
        transactionId,
        receiptNumber,
        paidDate: new Date(),
        payerName,
        payerEmail,
        notes,
        type: 'MANUAL_ENTRY',
      },
      include: {
        case: {
          include: {
            patient: true,
          },
        },
      },
    });

    return NextResponse.json({ payment }, { status: 201 });
  } catch (error) {
    console.error('Error recording payment:', error);
    return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 });
  }
}

