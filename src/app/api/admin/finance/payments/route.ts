import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

async function requireAdmin(session: any) {
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
  if (!user || !['SUPER_ADMIN', 'STAFF'].includes(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  return null;
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const authError = await requireAdmin(session);
    if (authError) return authError;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const paymentMethod = searchParams.get('paymentMethod');
    const caseId = searchParams.get('caseId');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) where.status = status;
    if (paymentMethod) where.paymentMethod = paymentMethod;
    if (caseId) where.caseId = caseId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [payments, total, agg] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          case: {
            select: {
              id: true,
              treatmentType: true,
              patient: { select: { id: true, name: true, email: true } },
            },
          },
          invoice: { select: { id: true, invoiceNumber: true, url: true } },
          refunds: { select: { id: true, amount: true, status: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.payment.count({ where }),
      prisma.payment.aggregate({
        where,
        _sum: { amount: true, refundAmount: true },
        _count: { id: true },
      }),
    ]);

    const totalAmount = agg._sum.amount || 0;
    const totalRefunds = agg._sum.refundAmount || 0;

    return NextResponse.json({
      payments,
      total,
      page,
      limit,
      summary: {
        totalAmount,
        totalRefunds,
        netAmount: totalAmount - totalRefunds,
        count: agg._count.id,
      },
    });
  } catch (error) {
    console.error('Error fetching admin payments:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
