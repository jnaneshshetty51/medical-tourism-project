import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/journey - Platform-wide patient journey milestones
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const caseId = searchParams.get('caseId');
    const status = searchParams.get('status');
    const category = searchParams.get('category');

    const where: any = {};
    if (caseId) where.caseId = caseId;
    if (status) where.status = status;
    if (category) where.category = category;

    const milestones = await prisma.patientJourneyMilestone.findMany({
      where,
      include: {
        case: {
          select: {
            id: true,
            treatmentType: true,
            patient: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: [
        { isCritical: 'desc' },
        { expectedDate: 'asc' },
        { createdAt: 'asc' },
      ],
      take: 200,
    });

    return NextResponse.json({ milestones });
  } catch (error) {
    console.error('Error fetching milestones:', error);
    return NextResponse.json(
      { error: 'Failed to fetch milestones' },
      { status: 500 }
    );
  }
}

