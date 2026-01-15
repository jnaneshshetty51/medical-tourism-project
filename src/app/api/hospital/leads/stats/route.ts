import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/leads/stats - Get lead statistics and funnel data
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

    // Get all leads for hospital
    const leads = await prisma.hospitalLead.findMany({
      where: { hospitalId: hospitalUser.hospitalId },
    });

    // Status distribution
    const statusCounts = {
      NEW: 0,
      CONTACTED: 0,
      QUALIFIED: 0,
      QUOTED: 0,
      NEGOTIATING: 0,
      CONVERTED: 0,
      LOST: 0,
    };

    leads.forEach((lead) => {
      if (statusCounts.hasOwnProperty(lead.status)) {
        statusCounts[lead.status as keyof typeof statusCounts]++;
      }
    });

    // Temperature distribution
    const temperatureCounts = {
      HOT: leads.filter((l) => l.temperature === 'HOT').length,
      WARM: leads.filter((l) => l.temperature === 'WARM').length,
      COLD: leads.filter((l) => l.temperature === 'COLD').length,
    };

    // Source distribution
    const sourceCounts: { [key: string]: number } = {};
    leads.forEach((lead) => {
      const source = lead.source || 'UNKNOWN';
      sourceCounts[source] = (sourceCounts[source] || 0) + 1;
    });

    // Conversion metrics
    const converted = leads.filter((l) => l.status === 'CONVERTED').length;
    const lost = leads.filter((l) => l.status === 'LOST').length;
    const active = leads.length - converted - lost;
    const conversionRate =
      leads.length > 0 ? ((converted / leads.length) * 100).toFixed(1) : '0';

    // Lost reasons
    const lostReasons: { [key: string]: number } = {};
    leads
      .filter((l) => l.lostReason)
      .forEach((lead) => {
        const reason = lead.lostReason || 'UNKNOWN';
        lostReasons[reason] = (lostReasons[reason] || 0) + 1;
      });

    // Quote expiry
    const now = new Date();
    const expiringSoon = leads.filter(
      (l) =>
        l.quoteExpiresAt &&
        l.quoteExpiresAt > now &&
        l.quoteExpiresAt < new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) &&
        l.status !== 'CONVERTED' &&
        l.status !== 'LOST'
    ).length;

    // Overdue follow-ups
    const overdueFollowUps = leads.filter(
      (l) =>
        l.nextFollowUpAt &&
        l.nextFollowUpAt < now &&
        l.status !== 'CONVERTED' &&
        l.status !== 'LOST'
    ).length;

    return NextResponse.json({
      stats: {
        total: leads.length,
        active,
        converted,
        lost,
        conversionRate,
        expiringSoon,
        overdueFollowUps,
      },
      funnel: statusCounts,
      temperature: temperatureCounts,
      sources: sourceCounts,
      lostReasons,
    });
  } catch (error) {
    console.error('Error fetching lead stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch lead stats' },
      { status: 500 }
    );
  }
}

