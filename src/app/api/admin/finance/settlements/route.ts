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
    const hospitalId = searchParams.get('hospitalId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) where.status = status;
    if (hospitalId) where.hospitalId = hospitalId;
    if (startDate || endDate) {
      where.periodStart = {};
      if (startDate) where.periodStart.gte = new Date(startDate);
      if (endDate) where.periodStart.lte = new Date(endDate);
    }

    // CommissionRecord serves as the settlement model
    const [settlements, total, agg] = await Promise.all([
      prisma.commissionRecord.findMany({
        where,
        include: { hospital: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.commissionRecord.count({ where }),
      prisma.commissionRecord.aggregate({
        where,
        _sum: { amount: true },
        _count: { id: true },
      }),
    ]);

    return NextResponse.json({
      settlements,
      total,
      page,
      limit,
      summary: {
        totalAmount: agg._sum.amount || 0,
        count: agg._count.id,
      },
    });
  } catch (error) {
    console.error('Error fetching admin settlements:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
