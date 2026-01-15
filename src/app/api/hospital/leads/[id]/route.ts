import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/leads/[id] - Get lead details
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

    const lead = await prisma.hospitalLead.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
      include: {
        activities: {
          orderBy: { performedAt: 'desc' },
        },
        followUpTasks: {
          orderBy: { dueDate: 'asc' },
        },
      },
    });

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    // Parse JSON fields
    const leadData = {
      ...lead,
      scoreBreakdown: lead.scoreBreakdown ? JSON.parse(lead.scoreBreakdown) : null,
      utm: lead.utm ? JSON.parse(lead.utm) : null,
      tags: lead.tags ? JSON.parse(lead.tags) : [],
    };

    return NextResponse.json({ lead: leadData });
  } catch (error) {
    console.error('Error fetching lead:', error);
    return NextResponse.json({ error: 'Failed to fetch lead' }, { status: 500 });
  }
}

// PUT /api/hospital/leads/[id] - Update lead
export async function PUT(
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

    const existing = await prisma.hospitalLead.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    const data = await request.json();

    // Recalculate score if relevant fields changed
    let updates: any = { ...data };
    
    if (
      data.budgetRange ||
      data.urgency ||
      data.name ||
      data.phone ||
      data.treatmentType
    ) {
      const tempLead = {
        ...existing,
        ...data,
      };
      updates.score = calculateLeadScore(tempLead);
      updates.temperature = getLeadTemperature(updates.score);
    }

    // Handle status changes
    if (data.status && data.status !== existing.status) {
      if (data.status === 'CONVERTED') {
        updates.convertedAt = new Date();
      } else if (data.status === 'LOST') {
        updates.lostAt = new Date();
      }

      // Create activity for status change
      await prisma.leadActivity.create({
        data: {
          leadId: id,
          type: 'STATUS_CHANGED',
          description: `Status changed from ${existing.status} to ${data.status}`,
          performedBy: session.user.id,
        },
      });
    }

    // Parse tags if provided
    if (data.tags) {
      updates.tags = JSON.stringify(data.tags);
    }

    const lead = await prisma.hospitalLead.update({
      where: { id },
      data: updates,
      include: {
        activities: {
          orderBy: { performedAt: 'desc' },
          take: 10,
        },
        followUpTasks: true,
      },
    });

    return NextResponse.json({ lead });
  } catch (error) {
    console.error('Error updating lead:', error);
    return NextResponse.json({ error: 'Failed to update lead' }, { status: 500 });
  }
}

// Helper function to calculate score (same as in main route)
function calculateLeadScore(lead: any): number {
  let score = 0;
  
  if (lead.budgetRange === 'HIGH') score += 30;
  else if (lead.budgetRange === 'MEDIUM') score += 20;
  else if (lead.budgetRange === 'LOW') score += 10;
  
  if (lead.urgency === 'IMMEDIATE') score += 30;
  else if (lead.urgency === 'WITHIN_MONTH') score += 20;
  else if (lead.urgency === 'WITHIN_3MONTHS') score += 10;
  
  let completeness = 0;
  if (lead.name) completeness += 5;
  if (lead.phone) completeness += 5;
  if (lead.email) completeness += 5;
  if (lead.treatmentType) completeness += 5;
  score += completeness;
  
  return Math.min(score, 100);
}

function getLeadTemperature(score: number): string {
  if (score >= 70) return 'HOT';
  if (score >= 40) return 'WARM';
  return 'COLD';
}

