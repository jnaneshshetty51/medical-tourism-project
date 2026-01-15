import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/finance/commissions - Get commission records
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

    const commissions = await prisma.commissionRecord.findMany({
      where: { hospitalId: hospitalUser.hospitalId },
      orderBy: { createdAt: 'desc' },
    });

    const totalCommission = commissions.reduce((sum, c) => sum + c.amount, 0);
    const paidCommission = commissions
      .filter((c) => c.status === 'PAID')
      .reduce((sum, c) => sum + c.amount, 0);
    const pendingCommission = commissions
      .filter((c) => c.status === 'PENDING')
      .reduce((sum, c) => sum + c.amount, 0);

    return NextResponse.json({
      commissions,
      summary: {
        totalCommission,
        paidCommission,
        pendingCommission,
      },
    });
  } catch (error) {
    console.error('Error fetching commissions:', error);
    return NextResponse.json({ error: 'Failed to fetch commissions' }, { status: 500 });
  }
}

// POST /api/hospital/finance/commissions - Calculate commission
export async function POST(request: Request) {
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

    const data = await request.json();
    const { paymentId, commissionRate } = data;

    if (!paymentId || commissionRate === undefined) {
      return NextResponse.json(
        { error: 'Payment ID and commission rate are required' },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    const commissionAmount = payment.amount * (commissionRate / 100);
    const hospitalShare = payment.amount - commissionAmount;

    // Update payment with commission details
    await prisma.payment.update({
      where: { id: paymentId },
      data: {
        platformFee: commissionAmount,
        hospitalShare,
        commissionRate,
      },
    });

    // Create commission record
    const commission = await prisma.commissionRecord.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        paymentId,
        amount: commissionAmount,
        commissionRate,
        baseAmount: payment.amount,
        periodStart: new Date(),
        periodEnd: new Date(),
      },
    });

    return NextResponse.json({ commission }, { status: 201 });
  } catch (error) {
    console.error('Error calculating commission:', error);
    return NextResponse.json({ error: 'Failed to calculate commission' }, { status: 500 });
  }
}

