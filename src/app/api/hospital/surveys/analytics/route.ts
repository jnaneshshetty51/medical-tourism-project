import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/surveys/analytics - Get survey analytics and NPS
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
    const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1));
    const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()));

    // Get or calculate NPS for the period
    let npsRecord = await prisma.nPSRecord.findUnique({
      where: {
        hospitalId_month_year_treatmentType: {
          hospitalId: hospitalUser.hospitalId,
          month,
          year,
          treatmentType: null as any,
        },
      },
    });

    if (!npsRecord) {
      // Calculate NPS from responses
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);

      const surveys = await prisma.survey.findMany({
        where: {
          hospitalId: hospitalUser.hospitalId,
          status: 'COMPLETED',
          respondedAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          responses: {
            where: {
              questionType: 'NPS',
            },
          },
        },
      });

      const npsResponses = surveys.flatMap((s) => s.responses);
      const totalResponses = npsResponses.length;

      const promoters = npsResponses.filter((r) => r.npsScore && r.npsScore >= 9).length;
      const passives = npsResponses.filter(
        (r) => r.npsScore && r.npsScore >= 7 && r.npsScore <= 8
      ).length;
      const detractors = npsResponses.filter((r) => r.npsScore && r.npsScore <= 6).length;

      const npsScore =
        totalResponses > 0
          ? ((promoters / totalResponses) * 100) - ((detractors / totalResponses) * 100)
          : 0;

      // Calculate average rating
      const ratingResponses = surveys.flatMap((s) =>
        s.responses.filter((r) => r.ratingScore)
      );
      const avgRating =
        ratingResponses.length > 0
          ? ratingResponses.reduce((sum, r) => sum + (r.ratingScore || 0), 0) /
            ratingResponses.length
          : 0;

      npsRecord = await prisma.nPSRecord.create({
        data: {
          hospitalId: hospitalUser.hospitalId,
          month,
          year,
          totalResponses,
          promoters,
          passives,
          detractors,
          npsScore,
          avgRating,
        },
      });
    }

    // Get recent NPS trend (last 6 months)
    const npsHistory = await prisma.nPSRecord.findMany({
      where: { hospitalId: hospitalUser.hospitalId },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
      take: 6,
    });

    // Get all responses for detailed analytics
    const allResponses = await prisma.surveyResponse.findMany({
      where: {
        survey: {
          hospitalId: hospitalUser.hospitalId,
          status: 'COMPLETED',
        },
      },
      include: {
        survey: {
          include: {
            case: {
              select: {
                patient: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    // Categorize feedback
    const negativeFeedback = allResponses.filter(
      (r) => (r.npsScore && r.npsScore <= 6) || (r.ratingScore && r.ratingScore < 3)
    );

    return NextResponse.json({
      nps: npsRecord,
      npsHistory,
      responseCount: allResponses.length,
      negativeFeedbackCount: negativeFeedback.length,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}

