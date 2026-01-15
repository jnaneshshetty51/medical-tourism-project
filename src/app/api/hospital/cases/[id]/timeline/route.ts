import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/cases/[caseId]/timeline - Get case timeline
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Verify case access
    const caseRecord = await prisma.case.findFirst({
      where: {
        id,
        hospitalAssignments: {
          some: { hospitalId: hospitalUser.hospitalId },
        },
      },
    });

    if (!caseRecord) {
      return NextResponse.json({ error: 'Case not found' }, { status: 404 });
    }

    // Get milestones
    const milestones = await prisma.patientJourneyMilestone.findMany({
      where: { caseId: id },
      orderBy: { displayOrder: 'asc' },
    });

    // Parse JSON fields and calculate delays
    const now = new Date();
    const milestonesData = milestones.map((m) => {
      let isDelayed = false;
      let delayDays = 0;

      if (m.expectedDate && m.status !== 'COMPLETED' && m.status !== 'SKIPPED') {
        const expected = new Date(m.expectedDate);
        const actualOrNow = m.actualDate ? new Date(m.actualDate) : now;

        if (actualOrNow > expected) {
          isDelayed = true;
          delayDays = Math.floor(
            (actualOrNow.getTime() - expected.getTime()) / (1000 * 60 * 60 * 24)
          );
        }
      }

      return {
        ...m,
        isDelayed,
        delayDays,
        dependsOn: m.dependsOn ? JSON.parse(m.dependsOn) : [],
        nextActions: m.nextActions ? JSON.parse(m.nextActions) : [],
        metadata: m.metadata ? JSON.parse(m.metadata) : null,
      };
    });

    // Calculate overall progress
    const completedCount = milestonesData.filter((m) => m.status === 'COMPLETED').length;
    const totalCount = milestonesData.length;
    const overallProgress =
      totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    // Identify critical path
    const criticalPath = milestonesData.filter((m) => m.isCritical);

    // Calculate expected vs actual
    const firstMilestone = milestonesData[0];
    const lastMilestone = milestonesData[milestonesData.length - 1];

    let expectedDuration = 0;
    let actualDuration = 0;

    if (firstMilestone?.expectedDate && lastMilestone?.expectedDate) {
      expectedDuration = Math.floor(
        (new Date(lastMilestone.expectedDate).getTime() -
          new Date(firstMilestone.expectedDate).getTime()) /
        (1000 * 60 * 60 * 24)
      );
    }

    if (firstMilestone?.actualDate) {
      const endDate = lastMilestone?.actualDate
        ? new Date(lastMilestone.actualDate)
        : now;
      actualDuration = Math.floor(
        (endDate.getTime() - new Date(firstMilestone.actualDate).getTime()) /
        (1000 * 60 * 60 * 24)
      );
    }

    // Next recommended actions
    const pendingMilestones = milestonesData.filter((m) => m.status === 'PENDING');
    const nextMilestone = pendingMilestones[0];

    return NextResponse.json({
      milestones: milestonesData,
      summary: {
        totalMilestones: totalCount,
        completedMilestones: completedCount,
        overallProgress,
        expectedDuration,
        actualDuration,
        isDelayed: actualDuration > expectedDuration,
        delayDays: Math.max(0, actualDuration - expectedDuration),
      },
      criticalPath,
      nextMilestone,
    });
  } catch (error) {
    console.error('Error fetching timeline:', error);
    return NextResponse.json({ error: 'Failed to fetch timeline' }, { status: 500 });
  }
}

// POST /api/hospital/cases/[caseId]/timeline - Create milestone
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const data = await request.json();

    const {
      name,
      description,
      category,
      expectedDate,
      isCritical,
      assignedTo,
      dependsOn,
      displayOrder,
      color,
      icon,
    } = data;

    if (!name || !category) {
      return NextResponse.json(
        { error: 'Name and category are required' },
        { status: 400 }
      );
    }

    const milestone = await prisma.patientJourneyMilestone.create({
      data: {
        caseId: id,
        name,
        description,
        category,
        expectedDate: expectedDate ? new Date(expectedDate) : null,
        isCritical: isCritical || false,
        assignedTo,
        dependsOn: dependsOn ? JSON.stringify(dependsOn) : null,
        displayOrder: displayOrder || 0,
        color,
        icon,
        createdBy: session.user.id,
      },
    });

    return NextResponse.json({ milestone }, { status: 201 });
  } catch (error) {
    console.error('Error creating milestone:', error);
    return NextResponse.json({ error: 'Failed to create milestone' }, { status: 500 });
  }
}

