import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/quotes - Platform-wide quote management
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const hospitalId = searchParams.get('hospitalId');
    const currency = searchParams.get('currency');

    const where: any = {};
    if (status) where.status = status;
    if (hospitalId) where.hospitalId = hospitalId;
    if (currency) where.currency = currency;

    const quotes = await prisma.quote.findMany({
      where,
      include: {
        hospital: {
          select: { id: true, name: true },
        },
        case: {
          select: {
            id: true,
            treatmentType: true,
            patient: {
              select: { name: true, email: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });

    return NextResponse.json({ quotes });
  } catch (error) {
    console.error('Error fetching quotes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch quotes' },
      { status: 500 }
    );
  }
}

