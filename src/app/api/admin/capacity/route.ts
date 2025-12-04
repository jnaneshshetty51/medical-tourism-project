import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/capacity - Platform-wide capacity planning
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get('hospitalId');

    // Get all cases with hospital assignments
    const where: any = {};
    if (hospitalId) {
      where.hospitalAssignments = {
        some: { hospitalId },
      };
    }

    const cases = await prisma.case.findMany({
      where,
      include: {
        hospitalAssignments: {
          include: {
            hospital: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    // Calculate capacity by treatment type
    const treatmentCapacity: { [key: string]: { total: number; used: number; hospitals: Set<string> } } = {};
    
    cases.forEach((c) => {
      const treatment = c.treatmentType || 'Unknown';
      if (!treatmentCapacity[treatment]) {
        treatmentCapacity[treatment] = { total: 0, used: 0, hospitals: new Set() };
      }
      treatmentCapacity[treatment].used++;
      c.hospitalAssignments?.forEach(ha => {
        treatmentCapacity[treatment].hospitals.add(ha.hospitalId);
      });
    });

    // Get capacity plans from TreatmentCapacity model
    const capacityPlans = await prisma.treatmentCapacity.findMany({
      where: hospitalId ? { hospitalId } : undefined,
      include: {
        hospital: {
          select: { id: true, name: true },
        },
      },
    });

    // Aggregate capacity data
    const capacityByTreatment = Object.entries(treatmentCapacity).map(([treatment, data]) => {
      // Sum up capacity from all hospitals for this treatment type
      const plans = capacityPlans.filter(p => p.treatmentType === treatment);
      const monthlyCapacity = plans.length > 0 
        ? plans.reduce((sum, p) => sum + p.monthlyCapacity, 0)
        : 100; // Default
      const utilizationPct = monthlyCapacity > 0 
        ? ((data.used / monthlyCapacity) * 100).toFixed(1)
        : '0';
      
      return {
        treatmentType: treatment,
        monthlyCapacity,
        currentCases: data.used,
        utilizationPct,
        remainingCapacity: Math.max(0, monthlyCapacity - data.used),
        isNearCapacity: parseFloat(utilizationPct) >= 80,
        status: parseFloat(utilizationPct) >= 100 ? 'FULL' : parseFloat(utilizationPct) >= 80 ? 'HIGH' : 'NORMAL',
        hospitalCount: data.hospitals.size,
      };
    });

    // Summary
    const totalCapacity = capacityByTreatment.reduce((sum, t) => sum + t.monthlyCapacity, 0);
    const totalUsed = capacityByTreatment.reduce((sum, t) => sum + t.currentCases, 0);
    const overallUtilization = totalCapacity > 0 
      ? ((totalUsed / totalCapacity) * 100).toFixed(1)
      : '0';

    // Bottlenecks
    const bottlenecks = capacityByTreatment.filter(t => t.isNearCapacity);

    // Forecast (simplified)
    const forecast = {
      nextMonth: totalUsed * 1.1, // 10% growth
      nextQuarter: totalUsed * 1.3, // 30% growth
      capacityNeeded: Math.max(0, totalUsed * 1.1 - totalCapacity),
    };

    return NextResponse.json({
      summary: {
        totalCapacity,
        currentCases: totalUsed,
        utilizationPct: overallUtilization,
        remainingCapacity: Math.max(0, totalCapacity - totalUsed),
      },
      capacityByTreatment,
      bottlenecks,
      forecast,
      hospitals: await prisma.hospital.findMany({
        where: hospitalId ? { id: hospitalId } : undefined,
        select: { id: true, name: true },
      }),
    });
  } catch (error) {
    console.error('Error fetching capacity data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch capacity data' },
      { status: 500 }
    );
  }
}

