import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// POST /api/hospital/leads/[id]/activity - Add activity to lead
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: leadId } = await params;

    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Verify lead ownership
    const lead = await prisma.hospitalLead.findFirst({
      where: {
        id: leadId,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    const data = await request.json();

    const { type, description, metadata, wasSuccessful, responseReceived } = data;

    if (!type || !description) {
      return NextResponse.json(
        { error: 'Type and description are required' },
        { status: 400 }
      );
    }

    const activity = await prisma.leadActivity.create({
      data: {
        leadId,
        type,
        description,
        metadata: metadata ? JSON.stringify(metadata) : null,
        wasSuccessful: wasSuccessful !== false,
        responseReceived: responseReceived || false,
        performedBy: session.user.id,
      },
    });

    // Update lead's last contacted date
    await prisma.hospitalLead.update({
      where: { id: leadId },
      data: {
        lastContactedAt: new Date(),
      },
    });

    return NextResponse.json({ activity }, { status: 201 });
  } catch (error) {
    console.error('Error creating activity:', error);
    return NextResponse.json({ error: 'Failed to create activity' }, { status: 500 });
  }
}

