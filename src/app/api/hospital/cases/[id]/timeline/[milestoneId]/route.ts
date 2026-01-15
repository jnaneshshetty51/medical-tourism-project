import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// PUT /api/hospital/cases/[caseId]/timeline/[milestoneId] - Update milestone
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; milestoneId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { milestoneId } = await params;

    const data = await request.json();

    const {
      status,
      actualDate,
      completedAt,
      progressPercent,
      delayReason,
      nextActions,
    } = data;

    // Calculate delays
    let updates: any = {
      status,
      progressPercent,
      delayReason,
      nextActions: nextActions ? JSON.stringify(nextActions) : undefined,
    };

    if (actualDate) {
      updates.actualDate = new Date(actualDate);
    }

    if (status === 'COMPLETED' && !completedAt) {
      updates.completedAt = new Date();
      updates.progressPercent = 100;
    }

    // Check for delays
    const milestone = await prisma.patientJourneyMilestone.findUnique({
      where: { id: milestoneId },
    });

    if (milestone?.expectedDate && actualDate) {
      const expected = new Date(milestone.expectedDate);
      const actual = new Date(actualDate);

      if (actual > expected) {
        const delayDays = Math.floor(
          (actual.getTime() - expected.getTime()) / (1000 * 60 * 60 * 24)
        );
        updates.isDelayed = true;
        updates.delayDays = delayDays;
      }
    }

    const updated = await prisma.patientJourneyMilestone.update({
      where: { id: milestoneId },
      data: updates,
    });

    return NextResponse.json({ milestone: updated });
  } catch (error) {
    console.error('Error updating milestone:', error);
    return NextResponse.json({ error: 'Failed to update milestone' }, { status: 500 });
  }
}

