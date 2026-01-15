import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/analytics/detailed - Comprehensive analytics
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
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Date range setup
    const dateFilter: any = {};
    if (startDate) dateFilter.gte = new Date(startDate);
    if (endDate) dateFilter.lte = new Date(endDate);

    // Fetch all data
    const [quotes, cases, assignments, leads, surgeons] = await Promise.all([
      prisma.quote.findMany({
        where: {
          hospitalId: hospitalUser.hospitalId,
          ...(Object.keys(dateFilter).length > 0 && { createdAt: dateFilter }),
        },
        include: { case: { include: { patient: true } } },
      }),
      prisma.case.findMany({
        where: {
          hospitalAssignments: {
            some: {
              hospitalId: hospitalUser.hospitalId,
            },
          },
          ...(Object.keys(dateFilter).length > 0 && { createdAt: dateFilter }),
        },
        include: {
          patient: true,
          quotes: true,
          payments: true,
          hospitalAssignments: true,
        },
      }),
      prisma.caseHospitalAssignment.findMany({
        where: {
          hospitalId: hospitalUser.hospitalId,
          ...(Object.keys(dateFilter).length > 0 && { createdAt: dateFilter }),
        },
        include: { case: { include: { quotes: true } } },
      }),
      prisma.hospitalLead.findMany({
        where: {
          hospitalId: hospitalUser.hospitalId,
          ...(Object.keys(dateFilter).length > 0 && { createdAt: dateFilter }),
        },
      }),
      prisma.surgeon.findMany({
        where: { hospitalId: hospitalUser.hospitalId },
        include: {
          _count: { select: { bookings: true } },
        },
      }),
    ]);

    // 1. Quote Win/Loss Analysis
    const quoteWinLoss = {
      total: quotes.length,
      accepted: quotes.filter((q) => q.status === 'ACCEPTED').length,
      rejected: quotes.filter((q) => q.status === 'REJECTED').length,
      pending: quotes.filter((q) => q.status === 'PENDING').length,
      winRate:
        quotes.length > 0
          ? ((quotes.filter((q) => q.status === 'ACCEPTED').length / quotes.length) * 100).toFixed(1)
          : '0',
      averageQuoteValue:
        quotes.length > 0
          ? quotes.reduce((sum, q) => sum + (q.costMin + q.costMax) / 2, 0) / quotes.length
          : 0,
    };

    // 2. Average Time to Quote
    const timesToQuote = assignments
      .filter((a) => a.case.quotes.length > 0)
      .map((a) => {
        const assignmentDate = new Date(a.createdAt);
        const firstQuoteDate = new Date(a.case.quotes[0].createdAt);
        return (firstQuoteDate.getTime() - assignmentDate.getTime()) / (1000 * 60 * 60); // Hours
      });

    const avgTimeToQuote =
      timesToQuote.length > 0
        ? timesToQuote.reduce((sum, t) => sum + t, 0) / timesToQuote.length
        : 0;

    // 3. Response Time Metrics
    const responseTimesExist = cases.filter(
      (c) => c.hospitalAssignments && c.hospitalAssignments.length > 0
    );
    const avgResponseTime = avgTimeToQuote; // Same as time to quote for now

    // 4. Revenue Analysis
    const acceptedQuotes = quotes.filter((q) => q.status === 'ACCEPTED');
    const totalRevenue = acceptedQuotes.reduce(
      (sum, q) => sum + (q.costMin + q.costMax) / 2,
      0
    );

    // Revenue by treatment type
    const revenueByTreatment: { [key: string]: number } = {};
    acceptedQuotes.forEach((q) => {
      const treatment = q.case.treatmentType || 'Unknown';
      revenueByTreatment[treatment] =
        (revenueByTreatment[treatment] || 0) + (q.costMin + q.costMax) / 2;
    });

    // 5. Treatment Capacity Utilization
    const treatmentTypes: { [key: string]: number } = {};
    cases.forEach((c) => {
      const treatment = c.treatmentType || 'Unknown';
      treatmentTypes[treatment] = (treatmentTypes[treatment] || 0) + 1;
    });

    // 6. Seasonal Trends (monthly)
    const monthlyData: { [key: string]: { cases: number; revenue: number; quotes: number } } =
      {};
    cases.forEach((c) => {
      const month = new Date(c.createdAt).toLocaleString('default', {
        month: 'short',
        year: 'numeric',
      });
      if (!monthlyData[month]) monthlyData[month] = { cases: 0, revenue: 0, quotes: 0 };
      monthlyData[month].cases++;
    });

    quotes.forEach((q) => {
      const month = new Date(q.createdAt).toLocaleString('default', {
        month: 'short',
        year: 'numeric',
      });
      if (!monthlyData[month]) monthlyData[month] = { cases: 0, revenue: 0, quotes: 0 };
      monthlyData[month].quotes++;
      if (q.status === 'ACCEPTED') {
        monthlyData[month].revenue += (q.costMin + q.costMax) / 2;
      }
    });

    // 7. Top Referring Countries
    const countryCounts: { [key: string]: number } = {};
    cases.forEach((c) => {
      const country = c.patient.country || 'Unknown';
      countryCounts[country] = (countryCounts[country] || 0) + 1;
    });

    const topCountries = Object.entries(countryCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([country, count]) => ({ country, count }));

    // 8. Most Profitable Treatments
    const profitableTreatments = Object.entries(revenueByTreatment)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([treatment, revenue]) => ({
        treatment,
        revenue,
        count: treatmentTypes[treatment] || 0,
        avgValue: revenue / (treatmentTypes[treatment] || 1),
      }));

    // 9. Lead Conversion Metrics
    const leadMetrics = {
      total: leads.length,
      converted: leads.filter((l) => l.status === 'CONVERTED').length,
      lost: leads.filter((l) => l.status === 'LOST').length,
      conversionRate:
        leads.length > 0
          ? ((leads.filter((l) => l.status === 'CONVERTED').length / leads.length) * 100).toFixed(
              1
            )
          : '0',
      avgScore:
        leads.length > 0
          ? (leads.reduce((sum, l) => sum + l.score, 0) / leads.length).toFixed(1)
          : '0',
    };

    // 10. Surgeon Utilization
    const surgeonUtilization = surgeons.map((s) => ({
      name: s.name,
      specialization: s.specialization,
      bookings: s._count.bookings,
      utilization: ((s._count.bookings / 30) * 100).toFixed(1), // Simplified
    }));

    // 11. Revenue Forecasting (simple linear projection)
    const recentMonths = Object.values(monthlyData).slice(-3);
    const avgMonthlyRevenue =
      recentMonths.length > 0
        ? recentMonths.reduce((sum, m) => sum + m.revenue, 0) / recentMonths.length
        : 0;
    
    const forecastedRevenue = {
      nextMonth: avgMonthlyRevenue * 1.05, // 5% growth assumption
      nextQuarter: avgMonthlyRevenue * 3 * 1.1, // 10% growth
      nextYear: avgMonthlyRevenue * 12 * 1.15, // 15% growth
    };

    // 12. Year-over-Year Comparison
    const currentYear = new Date().getFullYear();
    const lastYear = currentYear - 1;

    const currentYearCases = cases.filter(
      (c) => new Date(c.createdAt).getFullYear() === currentYear
    );
    const lastYearCases = cases.filter(
      (c) => new Date(c.createdAt).getFullYear() === lastYear
    );

    const yoyComparison = {
      cases: {
        current: currentYearCases.length,
        previous: lastYearCases.length,
        growth:
          lastYearCases.length > 0
            ? (
                ((currentYearCases.length - lastYearCases.length) / lastYearCases.length) *
                100
              ).toFixed(1)
            : '0',
      },
    };

    return NextResponse.json({
      quoteWinLoss,
      avgTimeToQuote: avgTimeToQuote.toFixed(1),
      avgResponseTime: avgResponseTime.toFixed(1),
      revenue: {
        total: totalRevenue,
        byTreatment: revenueByTreatment,
        forecasted: forecastedRevenue,
      },
      treatmentCapacity: treatmentTypes,
      seasonalTrends: monthlyData,
      topCountries,
      profitableTreatments,
      leadMetrics,
      surgeonUtilization,
      yoyComparison,
    });
  } catch (error) {
    console.error('Error fetching detailed analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}

