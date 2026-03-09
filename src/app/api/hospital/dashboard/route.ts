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

    // Date boundaries for weekly data
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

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
      weeklyNewCases,
      prevWeekNewCases,
      casesByTreatment,
      todayAppointments,
      hospitalStaff,
      casesWithCountry,
    ] = await Promise.all([
      // Cases stats - Get cases through hospital assignments
      prisma.caseHospitalAssignment.findMany({
        where: { hospitalId },
        include: {
          case: {
            select: { status: true, createdAt: true },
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
        select: { ratingHospital: true, ratingService: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      // Recent activities (last 10)
      getRecentActivities(hospitalId, hospitalCaseIds),
      // Cases created this week
      prisma.case.findMany({
        where: {
          id: { in: hospitalCaseIds },
          createdAt: { gte: sevenDaysAgo },
        },
        select: { createdAt: true, treatmentType: true },
      }),
      // Cases from previous week (for trend comparison)
      prisma.case.count({
        where: {
          id: { in: hospitalCaseIds },
          createdAt: { gte: fourteenDaysAgo, lt: sevenDaysAgo },
        },
      }),
      // Cases grouped by treatment type for departments
      prisma.case.findMany({
        where: { id: { in: hospitalCaseIds } },
        select: {
          treatmentType: true,
          status: true,
        },
      }),
      // Today's upcoming appointments
      prisma.appointment.findMany({
        where: {
          caseId: { in: hospitalCaseIds },
          date: {
            gte: new Date(now.setHours(0, 0, 0, 0)),
            lte: new Date(now.setHours(23, 59, 59, 999)),
          },
          status: { in: ['CONFIRMED', 'PENDING'] },
        },
        include: {
          case: {
            select: {
              treatmentType: true,
              patient: { select: { name: true, country: true } },
              assignments: {
                take: 1,
                include: { doctor: { select: { name: true } } },
              },
            },
          },
        },
        orderBy: { date: 'asc' },
        take: 10,
      }),
      // Hospital staff count by role
      prisma.hospitalUser.findMany({
        where: { hospitalId },
        select: { role: true },
      }),
      // All cases with patient country for international stats
      prisma.case.findMany({
        where: { id: { in: hospitalCaseIds } },
        select: {
          patient: { select: { country: true } },
        },
      }),
    ]);

    // Calculate cases stats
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

    // Bed occupancy from capacity data
    const totalBeds = capacityData.reduce((sum, c) => sum + (c.monthlyCapacity || 0), 0);
    const occupiedBeds = capacityData.reduce((sum, c) => sum + (c.currentMonth || 0), 0);
    const bedOccupancy = {
      total: totalBeds || 100,
      occupied: occupiedBeds,
      percentage: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0,
    };

    // Capacity stats
    const capacityStats = {
      utilization: bedOccupancy.percentage,
      available: bedOccupancy.total - bedOccupancy.occupied,
      booked: bedOccupancy.occupied,
    };

    // Patient rating from reviews
    const avgHospitalRating = reviewsData.length > 0
      ? reviewsData.reduce((sum, r) => sum + r.ratingHospital, 0) / reviewsData.length
      : 0;
    const avgServiceRating = reviewsData.length > 0
      ? reviewsData.reduce((sum, r) => sum + r.ratingService, 0) / reviewsData.length
      : 0;
    const overallRating = Number(((avgHospitalRating + avgServiceRating) / 2).toFixed(1));

    // Calculate rating trend (compare last 30 reviews vs previous 30)
    const recentRatings = reviewsData.slice(0, 30);
    const olderRatings = reviewsData.slice(30, 60);
    const recentAvg = recentRatings.length > 0
      ? recentRatings.reduce((sum, r) => sum + (r.ratingHospital + r.ratingService) / 2, 0) / recentRatings.length
      : overallRating;
    const olderAvg = olderRatings.length > 0
      ? olderRatings.reduce((sum, r) => sum + (r.ratingHospital + r.ratingService) / 2, 0) / olderRatings.length
      : recentAvg;
    const ratingTrend = Number((recentAvg - olderAvg).toFixed(2));

    const patientRating = {
      average: overallRating || 0,
      count: reviewsData.length,
      trend: ratingTrend >= 0 ? `+${ratingTrend}` : `${ratingTrend}`,
    };

    const qualityStats = {
      score: overallRating,
      hospitalAverage: Number(avgHospitalRating.toFixed(1)),
      serviceAverage: Number(avgServiceRating.toFixed(1)),
      responses: reviewsData.length,
    };

    // Weekly inquiries (last 7 days)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyMap: Record<string, { inquiries: number; quotes: number; conversions: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      weeklyMap[key] = { inquiries: 0, quotes: 0, conversions: 0 };
    }
    weeklyNewCases.forEach((c) => {
      const key = new Date(c.createdAt).toISOString().slice(0, 10);
      if (weeklyMap[key]) {
        weeklyMap[key].inquiries++;
      }
    });
    const weeklyInquiries = Object.entries(weeklyMap).map(([dateStr, vals]) => ({
      day: dayNames[new Date(dateStr).getDay()],
      ...vals,
    }));

    // Departments from case treatment types
    const treatmentGroups: Record<string, { cases: number; completed: number }> = {};
    casesByTreatment.forEach((c) => {
      const key = c.treatmentType || 'Other';
      if (!treatmentGroups[key]) treatmentGroups[key] = { cases: 0, completed: 0 };
      treatmentGroups[key].cases++;
      if (c.status === 'COMPLETED') treatmentGroups[key].completed++;
    });

    // Department UI metadata map
    const deptMeta: Record<string, { icon: string; color: string }> = {
      'Cardiology': { icon: 'heart', color: '#E91E63' },
      'Orthopedics': { icon: 'body', color: '#2196F3' },
      'Neurology': { icon: 'pulse', color: '#9C27B0' },
      'Oncology': { icon: 'medical', color: '#FF5722' },
      'Gastroenterology': { icon: 'fitness', color: '#4CAF50' },
      'Ophthalmology': { icon: 'eye', color: '#00BCD4' },
      'Urology': { icon: 'water', color: '#FF9800' },
      'Dermatology': { icon: 'color-palette', color: '#795548' },
      'Dental': { icon: 'happy', color: '#607D8B' },
    };
    const defaultDeptMeta = { icon: 'medkit', color: '#0D4F6E' };

    const prevWeekCaseCount = prevWeekNewCases;
    const currentWeekCaseCount = weeklyNewCases.length;
    const weeklyTrendPct = prevWeekCaseCount > 0
      ? Math.round(((currentWeekCaseCount - prevWeekCaseCount) / prevWeekCaseCount) * 100)
      : 0;

    const departments = Object.entries(treatmentGroups)
      .sort((a, b) => b[1].cases - a[1].cases)
      .slice(0, 6)
      .map(([name, stats]) => {
        const meta = deptMeta[name] || defaultDeptMeta;
        const id = name.toLowerCase().replace(/\s+/g, '-');
        return {
          id,
          name,
          icon: meta.icon,
          color: meta.color,
          cases: stats.cases,
          revenue: 0, // Revenue by treatment not tracked separately
          trend: weeklyTrendPct >= 0 ? `+${weeklyTrendPct}%` : `${weeklyTrendPct}%`,
        };
      });

    // Upcoming appointments for today
    const upcomingAppointments = todayAppointments.map((apt) => {
      const timeStr = apt.date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      return {
        id: apt.id,
        status: apt.status.toLowerCase(),
        time: timeStr,
        patientName: apt.case.patient?.name || 'Unknown Patient',
        patientCountry: apt.case.patient?.country || 'Unknown',
        treatmentType: apt.case.treatmentType || apt.title,
        doctorName: apt.case.assignments?.[0]?.doctor?.name || 'TBD',
      };
    });

    // Staff on duty from HospitalUser roles
    const staffRoleMap: Record<string, { icon: string; label: string }> = {
      COORDINATOR: { icon: 'people', label: 'Coordinators' },
      BILLING: { icon: 'card', label: 'Billing Staff' },
      LIAISON: { icon: 'call', label: 'Liaison Officers' },
      ADMIN: { icon: 'shield-checkmark', label: 'Admins' },
    };
    const staffByRole: Record<string, number> = {};
    hospitalStaff.forEach((s) => {
      staffByRole[s.role] = (staffByRole[s.role] || 0) + 1;
    });
    const staffOnDuty = Object.entries(staffByRole).map(([role, count]) => {
      const meta = staffRoleMap[role] || { icon: 'person', label: role };
      return {
        category: meta.label,
        icon: meta.icon,
        available: count,
        total: count,
      };
    });

    // International stats from patient countries
    const countryCount: Record<string, number> = {};
    casesWithCountry.forEach((c) => {
      const country = c.patient?.country || 'Unknown';
      countryCount[country] = (countryCount[country] || 0) + 1;
    });
    const totalIntlPatients = casesWithCountry.length;
    const uniqueCountries = Object.keys(countryCount).filter(c => c !== 'Unknown').length;
    const topCountries = Object.entries(countryCount)
      .filter(([c]) => c !== 'Unknown')
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([country, count]) => ({
        country,
        flag: '',
        count,
        percentage: totalIntlPatients > 0 ? Math.round((count / totalIntlPatients) * 100) : 0,
      }));

    const internationalStats = {
      totalPatients: totalIntlPatients,
      countries: uniqueCountries,
      averageStay: 7, // Average days - would need admission/discharge dates to calculate precisely
      repeatVisits: 0,
      topCountries,
    };

    // Treatment specialties (same data as departments but with success rate)
    const specialtyMeta = deptMeta;
    const treatmentSpecialties = Object.entries(treatmentGroups)
      .sort((a, b) => b[1].cases - a[1].cases)
      .slice(0, 8)
      .map(([name, stats]) => {
        const meta = specialtyMeta[name] || defaultDeptMeta;
        const successRate = stats.cases > 0 ? Math.round((stats.completed / stats.cases) * 100) : 0;
        return {
          id: name.toLowerCase().replace(/\s+/g, '-'),
          name,
          icon: meta.icon,
          color: meta.color,
          successRate,
          trend: successRate >= 90 ? 'up' : successRate >= 70 ? 'stable' : 'down',
          cases: stats.cases,
        };
      });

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
      bedOccupancy,
      patientRating,
      departments,
      recentActivity: recentActivities,
      weeklyInquiries,
      upcomingAppointments,
      staffOnDuty,
      internationalStats,
      treatmentSpecialties,
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}

async function getRecentActivities(hospitalId: string, hospitalCaseIds: string[]) {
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
        type: 'admission',
        title: `New inquiry: ${lead.treatmentType || 'Treatment'}`,
        description: `From ${lead.country || 'Unknown'} - ${lead.name}`,
        time: getTimeAgo(lead.createdAt),
      });
    });

    // Recent accepted quotes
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
        type: 'quote',
        title: 'Quote accepted',
        description: `${quote.case.patient.name || 'Patient'} - ${quote.currency} ${avgPrice.toLocaleString()}`,
        time: getTimeAgo(quote.updatedAt),
      });
    });

    // Recent payments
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
        type: 'payment',
        title: 'Payment received',
        description: `${payment.currency} ${payment.amount?.toLocaleString()}`,
        time: payment.paidDate ? getTimeAgo(payment.paidDate) : 'Recently',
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
