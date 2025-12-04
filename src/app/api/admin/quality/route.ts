import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/quality - Platform-wide quality metrics and certifications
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

    // Get certifications
    const certifications = await prisma.certification.findMany({
      where,
      include: {
        hospital: {
          select: { id: true, name: true },
        },
      },
      orderBy: { expiryDate: 'asc' },
    });

    // Get quality metrics
    const qualityMetrics = await prisma.qualityMetric.findMany({
      where,
      include: {
        hospital: {
          select: { id: true, name: true },
        },
      },
      orderBy: [{ periodStart: 'desc' }, { treatmentType: 'asc' }],
    });

    // Calculate platform-wide averages
    const platformMetrics = {
      avgSuccessRate: qualityMetrics.length > 0
        ? qualityMetrics.reduce((sum, m) => sum + m.successRate, 0) / qualityMetrics.length
        : 0,
      avgSatisfactionScore: qualityMetrics.length > 0
        ? qualityMetrics.reduce((sum, m) => sum + m.satisfactionScore, 0) / qualityMetrics.length
        : 0,
      avgRecoveryDays: qualityMetrics.length > 0
        ? qualityMetrics.reduce((sum, m) => sum + m.averageRecoveryDays, 0) / qualityMetrics.length
        : 0,
      totalCases: qualityMetrics.reduce((sum, m) => sum + m.totalCases, 0),
      totalComplications: qualityMetrics.reduce((sum, m) => sum + m.complicationCount, 0),
    };

    // Expiring certifications
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    const expiringCertifications = certifications.filter(
      (c) => c.expiryDate && new Date(c.expiryDate) <= thirtyDaysFromNow && c.status === 'ACTIVE'
    );

    return NextResponse.json({
      certifications,
      qualityMetrics,
      platformMetrics,
      expiringCertifications,
    });
  } catch (error) {
    console.error('Error fetching quality data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch quality data' },
      { status: 500 }
    );
  }
}

