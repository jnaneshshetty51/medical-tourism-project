import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/capacity - Get capacity overview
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

    // Get capacity limits
    const capacityLimits = await prisma.treatmentCapacity.findMany({
      where: {
        hospitalId: hospitalUser.hospitalId,
        isActive: true,
      },
    });

    // Get current month cases
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthCases = await prisma.case.findMany({
      where: {
        hospitalAssignments: {
          some: { hospitalId: hospitalUser.hospitalId },
        },
        createdAt: { gte: startOfMonth },
      },
    });

    // Calculate utilization for each treatment
    const capacityData = capacityLimits.map((capacity) => {
      const caseCount = monthCases.filter(
        (c) => c.treatmentType === capacity.treatmentType
      ).length;
      
      const utilizationPct = (caseCount / capacity.monthlyCapacity) * 100;
      const remainingCapacity = capacity.monthlyCapacity - caseCount;
      const isNearCapacity = utilizationPct >= capacity.alertThreshold;

      return {
        ...capacity,
        currentCases: caseCount,
        utilizationPct: utilizationPct.toFixed(1),
        remainingCapacity,
        isNearCapacity,
        status:
          utilizationPct >= 100
            ? 'FULL'
            : utilizationPct >= capacity.alertThreshold
            ? 'HIGH'
            : utilizationPct >= 50
            ? 'MODERATE'
            : 'LOW',
      };
    });

    // Overall capacity summary
    const totalCapacity = capacityLimits.reduce((sum, c) => sum + c.monthlyCapacity, 0);
    const totalCases = monthCases.length;
    const overallUtilization =
      totalCapacity > 0 ? ((totalCases / totalCapacity) * 100).toFixed(1) : '0';

    // Identify bottlenecks
    const bottlenecks = capacityData.filter((c) => parseFloat(c.utilizationPct) >= 90);

    // Capacity forecasting (simple linear)
    const lastMonthCases = await getLastMonthCases(hospitalUser.hospitalId);
    const avgGrowth = lastMonthCases > 0 ? ((totalCases - lastMonthCases) / lastMonthCases) : 0;
    
    const forecast = {
      nextMonth: Math.round(totalCases * (1 + avgGrowth)),
      nextQuarter: Math.round(totalCases * 3 * (1 + avgGrowth * 1.1)),
      capacityNeeded: Math.round(totalCases * (1 + avgGrowth) * 1.2), // 20% buffer
    };

    return NextResponse.json({
      summary: {
        totalCapacity,
        currentCases: totalCases,
        utilizationPct: overallUtilization,
        remainingCapacity: totalCapacity - totalCases,
      },
      capacityByTreatment: capacityData,
      bottlenecks,
      forecast,
    });
  } catch (error) {
    console.error('Error fetching capacity:', error);
    return NextResponse.json({ error: 'Failed to fetch capacity' }, { status: 500 });
  }
}

// POST /api/hospital/capacity - Create/Update capacity limit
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
      specialization,
      monthlyCapacity,
      weeklyCapacity,
      dailyCapacity,
      bedDays,
      orHours,
      surgeonHours,
      alertThreshold,
    } = data;

    if (!treatmentType || !monthlyCapacity) {
      return NextResponse.json(
        { error: 'Treatment type and monthly capacity are required' },
        { status: 400 }
      );
    }

    // Upsert capacity limit
    const capacity = await prisma.treatmentCapacity.upsert({
      where: {
        hospitalId_treatmentType: {
          hospitalId: hospitalUser.hospitalId,
          treatmentType,
        },
      },
      update: {
        specialization,
        monthlyCapacity: parseInt(monthlyCapacity),
        weeklyCapacity: weeklyCapacity ? parseInt(weeklyCapacity) : null,
        dailyCapacity: dailyCapacity ? parseInt(dailyCapacity) : null,
        bedDays: bedDays ? parseInt(bedDays) : null,
        orHours: orHours ? parseInt(orHours) : null,
        surgeonHours: surgeonHours ? parseInt(surgeonHours) : null,
        alertThreshold: alertThreshold ? parseInt(alertThreshold) : 80,
      },
      create: {
        hospitalId: hospitalUser.hospitalId,
        treatmentType,
        specialization,
        monthlyCapacity: parseInt(monthlyCapacity),
        weeklyCapacity: weeklyCapacity ? parseInt(weeklyCapacity) : null,
        dailyCapacity: dailyCapacity ? parseInt(dailyCapacity) : null,
        bedDays: bedDays ? parseInt(bedDays) : null,
        orHours: orHours ? parseInt(orHours) : null,
        surgeonHours: surgeonHours ? parseInt(surgeonHours) : null,
        alertThreshold: alertThreshold ? parseInt(alertThreshold) : 80,
      },
    });

    return NextResponse.json({ capacity });
  } catch (error) {
    console.error('Error saving capacity:', error);
    return NextResponse.json({ error: 'Failed to save capacity' }, { status: 500 });
  }
}

async function getLastMonthCases(hospitalId: string): Promise<number> {
  const startOfLastMonth = new Date();
  startOfLastMonth.setMonth(startOfLastMonth.getMonth() - 1);
  startOfLastMonth.setDate(1);
  startOfLastMonth.setHours(0, 0, 0, 0);

  const endOfLastMonth = new Date();
  endOfLastMonth.setDate(0);
  endOfLastMonth.setHours(23, 59, 59, 999);

  const cases = await prisma.case.findMany({
    where: {
      hospitalAssignments: {
        some: { hospitalId },
      },
      createdAt: {
        gte: startOfLastMonth,
        lte: endOfLastMonth,
      },
    },
  });

  return cases.length;
}

