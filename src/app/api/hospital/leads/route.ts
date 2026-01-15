import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// Helper function to calculate lead score
function calculateLeadScore(lead: any): number {
  let score = 0;
  
  // Budget score (0-30)
  if (lead.budgetRange === 'HIGH') score += 30;
  else if (lead.budgetRange === 'MEDIUM') score += 20;
  else if (lead.budgetRange === 'LOW') score += 10;
  
  // Urgency score (0-30)
  if (lead.urgency === 'IMMEDIATE') score += 30;
  else if (lead.urgency === 'WITHIN_MONTH') score += 20;
  else if (lead.urgency === 'WITHIN_3MONTHS') score += 10;
  
  // Engagement score (0-20)
  const activityCount = lead.activityCount || 0;
  score += Math.min(activityCount * 5, 20);
  
  // Information completeness (0-20)
  let completeness = 0;
  if (lead.name) completeness += 5;
  if (lead.phone) completeness += 5;
  if (lead.email) completeness += 5;
  if (lead.treatmentType) completeness += 5;
  score += completeness;
  
  return Math.min(score, 100);
}

// Helper to determine temperature
function getLeadTemperature(score: number): string {
  if (score >= 70) return 'HOT';
  if (score >= 40) return 'WARM';
  return 'COLD';
}

// GET /api/hospital/leads - List leads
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
    const status = searchParams.get('status');
    const temperature = searchParams.get('temperature');
    const assignedTo = searchParams.get('assignedTo');

    const where: any = { hospitalId: hospitalUser.hospitalId };
    if (status) where.status = status;
    if (temperature) where.temperature = temperature;
    if (assignedTo) where.assignedTo = assignedTo;

    const leads = await prisma.hospitalLead.findMany({
      where,
      include: {
        activities: {
          orderBy: { performedAt: 'desc' },
          take: 5,
        },
        followUpTasks: {
          where: { status: { in: ['PENDING', 'IN_PROGRESS'] } },
          orderBy: { dueDate: 'asc' },
        },
        _count: {
          select: {
            activities: true,
            followUpTasks: true,
          },
        },
      },
      orderBy: [
        { score: 'desc' },
        { updatedAt: 'desc' },
      ],
    });

    // Parse JSON fields
    const leadsData = leads.map((lead) => ({
      ...lead,
      scoreBreakdown: lead.scoreBreakdown
        ? JSON.parse(lead.scoreBreakdown)
        : null,
      utm: lead.utm ? JSON.parse(lead.utm) : null,
      tags: lead.tags ? JSON.parse(lead.tags) : [],
    }));

    return NextResponse.json({ leads: leadsData });
  } catch (error) {
    console.error('Error fetching leads:', error);
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 });
  }
}

// POST /api/hospital/leads - Create new lead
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
      email,
      name,
      phone,
      country,
      treatmentType,
      budgetRange,
      urgency,
      source,
      sourceDetails,
      notes,
      tags,
      priority,
    } = data;

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Calculate initial score
    const tempLead = {
      name,
      phone,
      email,
      treatmentType,
      budgetRange,
      urgency,
      activityCount: 0,
    };
    const score = calculateLeadScore(tempLead);
    const temperature = getLeadTemperature(score);

    const lead = await prisma.hospitalLead.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        email,
        name,
        phone,
        country,
        treatmentType,
        budgetRange,
        urgency,
        score,
        temperature,
        source,
        sourceDetails,
        notes,
        tags: tags ? JSON.stringify(tags) : null,
        priority: priority || 'MEDIUM',
        createdBy: session.user.id,
      },
    });

    // Create initial activity
    await prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        type: 'NOTE_ADDED',
        description: 'Lead created',
        performedBy: session.user.id,
      },
    });

    return NextResponse.json({ lead }, { status: 201 });
  } catch (error) {
    console.error('Error creating lead:', error);
    return NextResponse.json({ error: 'Failed to create lead' }, { status: 500 });
  }
}

