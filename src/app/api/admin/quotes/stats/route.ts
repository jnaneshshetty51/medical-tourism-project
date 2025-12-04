import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/quotes/stats - Platform-wide quote statistics
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get('hospitalId');

    const where: any = {};
    if (hospitalId) where.hospitalId = hospitalId;

    const [total, accepted, rejected, pending, quotes] = await Promise.all([
      prisma.quote.count({ where }),
      prisma.quote.count({ where: { ...where, status: 'ACCEPTED' } }),
      prisma.quote.count({ where: { ...where, status: 'REJECTED' } }),
      prisma.quote.count({ where: { ...where, status: 'PENDING' } }),
      prisma.quote.findMany({
        where,
        select: { costMin: true, costMax: true },
      }),
    ]);

    const conversionRate = total > 0 ? ((accepted / total) * 100).toFixed(1) : '0';
    const averageValue =
      quotes.length > 0
        ? quotes.reduce((sum, q) => sum + (q.costMin + q.costMax) / 2, 0) / quotes.length
        : 0;

    return NextResponse.json({
      stats: {
        total,
        accepted,
        rejected,
        pending,
        conversionRate,
        averageValue,
      },
    });
  } catch (error) {
    console.error('Error fetching quote stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch quote stats' },
      { status: 500 }
    );
  }
}

