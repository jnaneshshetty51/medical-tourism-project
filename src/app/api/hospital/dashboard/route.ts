import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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

    // Fetch all dashboard data in parallel
    const [
      casesData,
      leadsData,
      quotesData,
      paymentsData,
      npsData,
      capacityData,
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
        select: { status: true, totalPrice: true },
      }),
      // Payments stats
      prisma.payment.findMany({
        where: { hospitalId },
        select: { status: true, amount: true, currency: true },
      }),
      // NPS data
      prisma.nPSRecord.findFirst({
        where: { hospitalId },
        orderBy: [{ year: 'desc' }, { month: 'desc' }],
        take: 1,
      }),
      // Capacity data
      prisma.capacityPlan.findMany({
        where: { hospitalId },
        select: { totalCapacity: true, bookedCapacity: true },
      }),
      // Recent activities (last 10)
      getRecentActivities(hospitalId),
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
      .reduce((sum, q) => sum + (q.totalPrice || 0), 0);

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
    const totalCapacity = capacityData.reduce((sum, c) => sum + (c.totalCapacity || 0), 0);
    const bookedCapacity = capacityData.reduce((sum, c) => sum + (c.bookedCapacity || 0), 0);
    const utilization = totalCapacity > 0 ? Math.round((bookedCapacity / totalCapacity) * 100) : 0;

    const capacityStats = {
      utilization,
      available: totalCapacity - bookedCapacity,
      booked: bookedCapacity,
    };

    return NextResponse.json({
      stats: {
        cases: casesStats,
        leads: leadsStats,
        quotes: quotesStats,
        revenue: revenueStats,
        nps: npsStats,
        capacity: capacityStats,
      },
      recentActivities,
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}

async function getRecentActivities(hospitalId: string) {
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
        patientName: true,
        totalPrice: true,
        currency: true,
        updatedAt: true,
      },
    });

    recentQuotes.forEach((quote) => {
      activities.push({
        id: `quote-${quote.id}`,
        type: 'QUOTE',
        message: `Quote accepted by ${quote.patientName} - ${quote.currency} ${quote.totalPrice?.toLocaleString()}`,
        timestamp: getTimeAgo(quote.updatedAt),
        icon: '💰',
      });
    });

    // Recent payments
    const recentPayments = await prisma.payment.findMany({
      where: { hospitalId, status: 'COMPLETED' },
      orderBy: { paidAt: 'desc' },
      take: 2,
      select: {
        id: true,
        amount: true,
        currency: true,
        paidAt: true,
      },
    });

    recentPayments.forEach((payment) => {
      activities.push({
        id: `payment-${payment.id}`,
        type: 'PAYMENT',
        message: `Payment received - ${payment.currency} ${payment.amount?.toLocaleString()}`,
        timestamp: payment.paidAt ? getTimeAgo(payment.paidAt) : 'Recently',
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

