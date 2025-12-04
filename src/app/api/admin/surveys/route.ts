import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/surveys - Platform-wide surveys and NPS
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get('hospitalId');
    const status = searchParams.get('status');

    const where: any = {};
    if (hospitalId) where.hospitalId = hospitalId;
    if (status) where.status = status;

    const surveys = await prisma.survey.findMany({
      where,
      include: {
        template: {
          select: { name: true, surveyType: true },
        },
        hospital: {
          select: { id: true, name: true },
        },
        responses: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Get NPS records
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const npsRecords = await prisma.nPSRecord.findMany({
      where: hospitalId ? { hospitalId } : undefined,
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
      take: 12, // Last 12 months
    });

    // Calculate platform-wide NPS
    const platformNPS = {
      totalResponses: surveys.filter(s => s.status === 'COMPLETED').length,
      promoters: surveys.filter(s => {
        const npsResponse = s.responses.find(r => r.npsCategory === 'PROMOTER');
        return npsResponse !== undefined;
      }).length,
      passives: surveys.filter(s => {
        const npsResponse = s.responses.find(r => r.npsCategory === 'PASSIVE');
        return npsResponse !== undefined;
      }).length,
      detractors: surveys.filter(s => {
        const npsResponse = s.responses.find(r => r.npsCategory === 'DETRACTOR');
        return npsResponse !== undefined;
      }).length,
    };

    const npsScore = platformNPS.totalResponses > 0
      ? ((platformNPS.promoters - platformNPS.detractors) / platformNPS.totalResponses) * 100
      : 0;

    return NextResponse.json({
      surveys,
      npsRecords,
      platformNPS: {
        ...platformNPS,
        npsScore: npsScore.toFixed(1),
      },
    });
  } catch (error) {
    console.error('Error fetching surveys:', error);
    return NextResponse.json(
      { error: 'Failed to fetch surveys' },
      { status: 500 }
    );
  }
}

