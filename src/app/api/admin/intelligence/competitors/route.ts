import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/intelligence/competitors - Platform-wide competitor data
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get('hospitalId');
    const threatLevel = searchParams.get('threatLevel');
    const competitorType = searchParams.get('competitorType');

    const where: any = {
      isActive: true,
      isMonitored: true,
    };

    if (hospitalId) where.hospitalId = hospitalId;
    if (threatLevel) where.threatLevel = threatLevel;
    if (competitorType) where.competitorType = competitorType;

    const competitors = await prisma.competitorHospital.findMany({
      where,
      include: {
        pricingData: {
          take: 10,
          orderBy: { lastUpdated: 'desc' },
        },
      },
      orderBy: [
        { threatLevel: 'desc' },
        { name: 'asc' },
      ],
    });

    // Parse JSON fields
    const competitorsWithParsed = competitors.map((c) => ({
      ...c,
      specializations: c.specializations ? JSON.parse(c.specializations) : [],
      strengths: c.strengths ? JSON.parse(c.strengths) : [],
      weaknesses: c.weaknesses ? JSON.parse(c.weaknesses) : [],
    }));

    return NextResponse.json({ competitors: competitorsWithParsed });
  } catch (error) {
    console.error('Error fetching competitors:', error);
    return NextResponse.json(
      { error: 'Failed to fetch competitors' },
      { status: 500 }
    );
  }
}

