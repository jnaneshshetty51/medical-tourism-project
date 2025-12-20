import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/leads/stats - Platform-wide lead statistics
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get('hospitalId');

    const where: any = {};
    if (hospitalId) where.hospitalId = hospitalId;

    // Get all leads
    const allLeads = await prisma.hospitalLead.findMany({
      where,
      include: {
        hospital: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const total = allLeads.length;
    const active = allLeads.filter(l => !['CONVERTED', 'LOST'].includes(l.status)).length;
    const converted = allLeads.filter(l => l.status === 'CONVERTED').length;
    const lost = allLeads.filter(l => l.status === 'LOST').length;
    const conversionRate = total > 0 ? ((converted / total) * 100).toFixed(1) : '0.0';

    // Quotes expiring soon (within 7 days)
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const expiringSoon = allLeads.filter(lead => {
      if (!lead.quoteExpiresAt) return false;
      const expiry = new Date(lead.quoteExpiresAt);
      return expiry > now && expiry <= sevenDaysFromNow;
    }).length;

    // Overdue follow-ups
    const overdueFollowUps = allLeads.filter(lead => {
      if (!lead.nextFollowUpAt) return false;
      return new Date(lead.nextFollowUpAt) < now;
    }).length;

    // Conversion funnel
    const funnel = {
      NEW: allLeads.filter(l => l.status === 'NEW').length,
      CONTACTED: allLeads.filter(l => l.status === 'CONTACTED').length,
      QUALIFIED: allLeads.filter(l => l.status === 'QUALIFIED').length,
      QUOTED: allLeads.filter(l => l.status === 'QUOTED').length,
      NEGOTIATING: allLeads.filter(l => l.status === 'NEGOTIATING').length,
      CONVERTED: converted,
      LOST: lost,
    };

    // Leads by hospital
    const leadsByHospital = await prisma.hospitalLead.groupBy({
      by: ['hospitalId'],
      where,
      _count: {
        id: true,
      },
    });

    const hospitalStats = await Promise.all(
      leadsByHospital.map(async (item) => {
        if (!item.hospitalId) {
          return {
            hospitalId: 'unassigned',
            hospitalName: 'Platform / Unassigned',
            count: item._count.id,
          };
        }
        const hospital = await prisma.hospital.findUnique({
          where: { id: item.hospitalId },
          select: { name: true },
        });
        return {
          hospitalId: item.hospitalId,
          hospitalName: hospital?.name || 'Unknown',
          count: item._count.id,
        };
      })
    );

    return NextResponse.json({
      stats: {
        total,
        active,
        converted,
        lost,
        conversionRate,
        expiringSoon,
        overdueFollowUps,
      },
      funnel,
      hospitalStats,
    });
  } catch (error) {
    console.error('Error fetching lead stats:', error);
    return NextResponse.json({ error: 'Failed to fetch lead statistics' }, { status: 500 });
  }
}












