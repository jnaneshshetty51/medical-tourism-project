import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/quality/metrics - Get quality metrics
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
    const treatmentType = searchParams.get('treatmentType');

    const where: any = {
      hospitalId: hospitalUser.hospitalId,
    };

    if (treatmentType) where.treatmentType = treatmentType;

    const metrics = await prisma.qualityMetric.findMany({
      where,
      orderBy: { periodStart: 'desc' },
    });

    // Calculate overall metrics
    const totalCases = metrics.reduce((sum, m) => sum + m.totalCases, 0);
    const totalSuccessful = metrics.reduce((sum, m) => sum + m.successfulCases, 0);
    const overallSuccessRate = totalCases > 0 ? (totalSuccessful / totalCases) * 100 : 0;

    const avgSatisfaction =
      metrics.length > 0
        ? metrics.reduce((sum, m) => sum + m.satisfactionScore, 0) / metrics.length
        : 0;

    const avgRecovery =
      metrics.length > 0
        ? metrics.reduce((sum, m) => sum + m.averageRecoveryDays, 0) / metrics.length
        : 0;

    const totalComplications = metrics.reduce((sum, m) => sum + m.complicationCount, 0);
    const overallComplicationRate =
      totalCases > 0 ? (totalComplications / totalCases) * 100 : 0;

    return NextResponse.json({
      metrics,
      summary: {
        totalCases,
        overallSuccessRate,
        avgSatisfaction,
        avgRecovery,
        overallComplicationRate,
      },
    });
  } catch (error) {
    console.error('Error fetching metrics:', error);
    return NextResponse.json({ error: 'Failed to fetch metrics' }, { status: 500 });
  }
}

// POST /api/hospital/quality/metrics - Create quality metric
export async function POST(request: Request) {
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

    const data = await request.json();

    const {
      treatmentType,
      totalCases,
      successfulCases,
      satisfactionScore,
      reviewCount,
      averageRecoveryDays,
      complicationCount,
      minorComplications,
      majorComplications,
      readmissionCount,
      periodStart,
      periodEnd,
      isPublic,
    } = data;

    if (!treatmentType || totalCases === undefined || !periodStart || !periodEnd) {
      return NextResponse.json(
        { error: 'Treatment type, total cases, and period are required' },
        { status: 400 }
      );
    }

    // Calculate rates
    const successRate =
      totalCases > 0 ? ((successfulCases || 0) / totalCases) * 100 : 0;
    const complicationRate =
      totalCases > 0 ? ((complicationCount || 0) / totalCases) * 100 : 0;
    const readmissionRate =
      totalCases > 0 ? ((readmissionCount || 0) / totalCases) * 100 : 0;

    const metric = await prisma.qualityMetric.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        treatmentType,
        totalCases,
        successfulCases: successfulCases || 0,
        successRate,
        satisfactionScore: satisfactionScore || 0,
        reviewCount: reviewCount || 0,
        averageRecoveryDays: averageRecoveryDays || 0,
        complicationCount: complicationCount || 0,
        complicationRate,
        minorComplications: minorComplications || 0,
        majorComplications: majorComplications || 0,
        readmissionCount: readmissionCount || 0,
        readmissionRate,
        periodStart: new Date(periodStart),
        periodEnd: new Date(periodEnd),
        isPublic: isPublic !== false,
      },
    });

    return NextResponse.json({ metric }, { status: 201 });
  } catch (error) {
    console.error('Error creating metric:', error);
    return NextResponse.json({ error: 'Failed to create metric' }, { status: 500 });
  }
}

