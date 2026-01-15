import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/waitlist - Get waitlist entries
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
    const treatmentType = searchParams.get('treatmentType');

    const where: any = { hospitalId: hospitalUser.hospitalId };
    if (status) where.status = status;
    if (treatmentType) where.treatmentType = treatmentType;

    const waitlistEntries = await prisma.waitlistEntry.findMany({
      where,
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            country: true,
          },
        },
        case: {
          select: {
            id: true,
            status: true,
          },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'asc' },
      ],
    });

    // Calculate positions
    const byTreatment: { [key: string]: typeof waitlistEntries } = {};
    waitlistEntries.forEach((entry) => {
      if (!byTreatment[entry.treatmentType]) {
        byTreatment[entry.treatmentType] = [];
      }
      byTreatment[entry.treatmentType].push(entry);
    });

    // Assign positions
    Object.values(byTreatment).forEach((entries) => {
      entries.forEach((entry, index) => {
        entry.position = index + 1;
      });
    });

    return NextResponse.json({ waitlist: waitlistEntries });
  } catch (error) {
    console.error('Error fetching waitlist:', error);
    return NextResponse.json({ error: 'Failed to fetch waitlist' }, { status: 500 });
  }
}

// POST /api/hospital/waitlist - Add to waitlist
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
      patientId,
      caseId,
      treatmentType,
      preferredDate,
      urgency,
      priority,
      notes,
    } = data;

    if (!patientId || !treatmentType) {
      return NextResponse.json(
        { error: 'Patient ID and treatment type are required' },
        { status: 400 }
      );
    }

    // Calculate estimated wait time
    const waitingCount = await prisma.waitlistEntry.count({
      where: {
        hospitalId: hospitalUser.hospitalId,
        treatmentType,
        status: 'WAITING',
      },
    });

    const estimatedWait = waitingCount * 7; // Simplified: 1 week per person ahead

    const entry = await prisma.waitlistEntry.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        patientId,
        caseId,
        treatmentType,
        preferredDate: preferredDate ? new Date(preferredDate) : null,
        urgency: urgency || 'NORMAL',
        priority: priority || 0,
        estimatedWait,
      },
      include: {
        patient: true,
      },
    });

    // Create notification for patient
    await prisma.notification.create({
      data: {
        userId: patientId,
        type: 'SYSTEM',
        title: 'Added to Waitlist',
        message: `You've been added to the waitlist for ${treatmentType}. Estimated wait: ${estimatedWait} days`,
        priority: 'NORMAL',
      },
    });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error('Error adding to waitlist:', error);
    return NextResponse.json({ error: 'Failed to add to waitlist' }, { status: 500 });
  }
}

