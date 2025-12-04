import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/intelligence/winloss - Platform-wide win/loss records
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get('hospitalId');
    const outcome = searchParams.get('outcome');

    const where: any = {};
    if (hospitalId) where.hospitalId = hospitalId;
    if (outcome) where.outcome = outcome;

    const records = await prisma.winLossRecord.findMany({
      where,
      include: {
        competitor: {
          select: { id: true, name: true },
        },
      },
      orderBy: { decisionDate: 'desc' },
      take: 100,
    });

    return NextResponse.json({ records });
  } catch (error) {
    console.error('Error fetching win/loss records:', error);
    return NextResponse.json(
      { error: 'Failed to fetch win/loss records' },
      { status: 500 }
    );
  }
}

