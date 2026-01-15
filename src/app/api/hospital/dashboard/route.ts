import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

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

    const hospitalId = hospitalUser.hospitalId;

    // Get hospital's case IDs first
    const hospitalAssignments = await prisma.caseHospitalAssignment.findMany({
      where: { hospitalId },
      select: { caseId: true },
    });
    const hospitalCaseIds = hospitalAssignments.map(a => a.caseId);

    // Fetch all dashboard data in parallel
    const [
      casesData,
      leadsData,
      quotesData,
      paymentsData,
      npsData,
      capacityData,
      reviewsData,
      recentActivities,
    ] = await Promise.all([
      // Cases stats - Get cases through hospital assignments
      prisma.caseHospitalAssignment.findMany({
        where: { hospitalId },
        include: {
          case: {
            select: { status: true },
          },
        },
      }),
      // Leads stats
      prisma.hospitalLead.findMany({
        where: { hospitalId },
        select: { status: true, score: true },
      }),
      // Quotes stats
      prisma.quote.findMany({
        where: { hospitalId },
        select: { status: true, costMin: true, costMax: true },
      }),
      // Payments stats - Get payments for hospital's cases
      prisma.payment.findMany({
        where: { caseId: { in: hospitalCaseIds } },
        select: { status: true, amount: true, currency: true },
      }),
      // NPS data
      prisma.nPSRecord.findFirst({
        where: { hospitalId },
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        take: 1,
      }),
      // Capacity data - Using TreatmentCapacity model
      prisma.treatmentCapacity.findMany({
        where: { hospitalId },
        select: { monthlyCapacity: true, currentMonth: true },
      }),
      // Case Reviews for Quality Score
      prisma.caseReview.findMany({
        where: { caseId: { in: hospitalCaseIds } },
        select: { ratingHospital: true, ratingService: true },
      }),
      // Recent activities (last 10)
      getRecentActivities(hospitalId, hospitalCaseIds),
    ]);

    // Calculate cases stats - Extract case data from assignments
    const cases = casesData.map((assignment) => assignment.case);
    const casesStats = {
      total: cases.length,
      active: cases.filter((c) => c.status === 'ACTIVE' || c.status === 'IN_PROGRESS').length,
      completed: cases.filter((c) => c.status === 'COMPLETED').length,
      pending: cases.filter((c) => c.status === 'PENDING' || c.status === 'NEW').length,
    };

    // Calculate leads stats
    const hotLeads = leadsData.filter((l) => l.score && l.score >= 80).length;
    const qualifiedLeads = leadsData.filter((l) => l.status === 'QUALIFIED').length;
    const convertedLeads = leadsData.filter((l) => l.status === 'CONVERTED').length;
    const conversionRate = leadsData.length > 0 ? (convertedLeads / leadsData.length) * 100 : 0;

    const leadsStats = {
      total: leadsData.length,
      hot: hotLeads,
      qualified: qualifiedLeads,
      conversionRate: Math.round(conversionRate),
    };

    // Calculate quotes stats
    const sentQuotes = quotesData.filter((q) => q.status === 'SENT').length;
    const acceptedQuotes = quotesData.filter((q) => q.status === 'ACCEPTED').length;
    const totalQuoteValue = quotesData
      .filter((q) => q.status === 'ACCEPTED')
      .reduce((sum, q) => sum + ((q.costMin + q.costMax) / 2), 0);

    const quotesStats = {
      total: quotesData.length,
      sent: sentQuotes,
      accepted: acceptedQuotes,
      value: totalQuoteValue,
    };

    // Calculate revenue stats
    const totalRevenue = paymentsData.reduce((sum, p) => sum + (p.amount || 0), 0);
    const receivedRevenue = paymentsData
      .filter((p) => p.status === 'COMPLETED' || p.status === 'PAID')
      .reduce((sum, p) => sum + (p.amount || 0), 0);
    const pendingRevenue = paymentsData
      .filter((p) => p.status === 'PENDING' || p.status === 'SCHEDULED')
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    const revenueStats = {
      total: totalRevenue,
      pending: pendingRevenue,
      received: receivedRevenue,
      currency: 'USD',
    };

    // NPS stats
    const npsStats = {
      score: npsData?.npsScore || 0,
      responses: npsData?.totalResponses || 0,
      trend: npsData?.npsChange && npsData.npsChange > 0 ? 'up' : 'down',
    };

    // Capacity stats
    const totalCapacity = capacityData.reduce((sum, c) => sum + (c.monthlyCapacity || 0), 0);
    const bookedCapacity = capacityData.reduce((sum, c) => sum + (c.currentMonth || 0), 0);
    const utilization = totalCapacity > 0 ? Math.round((bookedCapacity / totalCapacity) * 100) : 0;

    const capacityStats = {
      utilization,
      available: totalCapacity - bookedCapacity,
      booked: bookedCapacity,
    };

    // Calculate quality stats
    const avgHospitalRating = reviewsData.length > 0
      ? reviewsData.reduce((sum, r) => sum + r.ratingHospital, 0) / reviewsData.length
      : 0;
    const avgServiceRating = reviewsData.length > 0
      ? reviewsData.reduce((sum, r) => sum + r.ratingService, 0) / reviewsData.length
      : 0;

    const qualityStats = {
      score: Number(((avgHospitalRating + avgServiceRating) / 2).toFixed(1)),
      hospitalAverage: Number(avgHospitalRating.toFixed(1)),
      serviceAverage: Number(avgServiceRating.toFixed(1)),
      responses: reviewsData.length,
    };

    return NextResponse.json({
      stats: {
        cases: casesStats,
        leads: leadsStats,
        quotes: quotesStats,
        revenue: revenueStats,
        nps: npsStats,
        capacity: capacityStats,
        quality: qualityStats,
      },
      recentActivities,
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}

async function getRecentActivities(hospitalId: string, hospitalCaseIds: string[]) {
  // Get recent activities from different sources
  const activities: any[] = [];

  try {
    // Recent leads
    const recentLeads = await prisma.hospitalLead.findMany({
      where: { hospitalId },
      orderBy: { createdAt: 'desc' },
      take: 3,
      select: {
        id: true,
        name: true,
        treatmentType: true,
        country: true,
        createdAt: true,
      },
    });

    recentLeads.forEach((lead) => {
      activities.push({
        id: `lead-${lead.id}`,
        type: 'LEAD',
        message: `New lead from ${lead.country || 'Unknown'} for ${lead.treatmentType || 'treatment'}`,
        timestamp: getTimeAgo(lead.createdAt),
        icon: '🎯',
      });
    });

    // Recent quotes
    const recentQuotes = await prisma.quote.findMany({
      where: { hospitalId, status: 'ACCEPTED' },
      orderBy: { updatedAt: 'desc' },
      take: 2,
      select: {
        id: true,
        costMin: true,
        costMax: true,
        currency: true,
        updatedAt: true,
        case: {
          select: {
            patient: {
              select: { name: true }
            }
          }
        }
      },
    });

    recentQuotes.forEach((quote) => {
      const avgPrice = (quote.costMin + quote.costMax) / 2;
      activities.push({
        id: `quote-${quote.id}`,
        type: 'QUOTE',
        message: `Quote accepted by ${quote.case.patient.name || 'Patient'} - ${quote.currency} ${avgPrice.toLocaleString()}`,
        timestamp: getTimeAgo(quote.updatedAt),
        icon: '💰',
      });
    });

    // Recent payments - Get payments for hospital's cases
    const recentPayments = await prisma.payment.findMany({
      where: {
        caseId: { in: hospitalCaseIds },
        status: 'PAID'
      },
      orderBy: { paidDate: 'desc' },
      take: 2,
      select: {
        id: true,
        amount: true,
        currency: true,
        paidDate: true,
      },
    });

    recentPayments.forEach((payment) => {
      activities.push({
        id: `payment-${payment.id}`,
        type: 'PAYMENT',
        message: `Payment received - ${payment.currency} ${payment.amount?.toLocaleString()}`,
        timestamp: payment.paidDate ? getTimeAgo(payment.paidDate) : 'Recently',
        icon: '💵',
      });
    });

    // Sort by most recent and return top 10
    return activities.slice(0, 10);
  } catch (error) {
    console.error('Error fetching recent activities:', error);
    return [];
  }
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

