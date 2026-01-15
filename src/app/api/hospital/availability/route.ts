import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/availability - List availability slots
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const resourceType = searchParams.get('resourceType');
    const surgeonId = searchParams.get('surgeonId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const isAvailable = searchParams.get('isAvailable');

    // Build filter
    const where: any = {
      hospitalId: hospitalUser.hospitalId,
    };

    if (resourceType) {
      where.resourceType = resourceType;
    }

    if (surgeonId) {
      where.surgeonId = surgeonId;
    }

    if (startDate) {
      where.date = {
        ...where.date,
        gte: new Date(startDate),
      };
    }

    if (endDate) {
      where.date = {
        ...where.date,
        lte: new Date(endDate),
      };
    }

    if (isAvailable !== null && isAvailable !== undefined && isAvailable !== '') {
      where.isAvailable = isAvailable === 'true';
    }

    const availabilities = await prisma.hospitalAvailability.findMany({
      where,
      include: {
        surgeon: true,
        bookings: {
          where: {
            status: {
              in: ['CONFIRMED', 'IN_PROGRESS'],
            },
          },
        },
      },
      orderBy: [
        { date: 'asc' },
        { startTime: 'asc' },
      ],
    });

    // Parse JSON fields and calculate actual availability
    const availabilitiesData = availabilities.map((avail) => {
      const bookedCapacity = avail.bookings.length;
      const actualAvailableCapacity = avail.totalCapacity - bookedCapacity;
      
      return {
        ...avail,
        recurrenceRule: avail.recurrenceRule
          ? JSON.parse(avail.recurrenceRule)
          : null,
        bookedCapacity,
        actualAvailableCapacity,
      };
    });

    return NextResponse.json({ availabilities: availabilitiesData });
  } catch (error) {
    console.error('Error fetching availabilities:', error);
    return NextResponse.json(
      { error: 'Failed to fetch availabilities' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/availability - Create availability slot(s)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const data = await request.json();

    const {
      resourceType,
      resourceId,
      resourceName,
      surgeonId,
      date,
      startTime,
      endTime,
      totalCapacity,
      isBlocked,
      blockReason,
      isRecurring,
      recurrenceRule,
      bufferBefore,
      bufferAfter,
      notes,
    } = data;

    // Validation
    if (!resourceType || !resourceName || !date || !startTime || !endTime) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // If recurring, create multiple slots
    if (isRecurring && recurrenceRule) {
      const slots = await createRecurringSlots({
        hospitalId: hospitalUser.hospitalId,
        resourceType,
        resourceId,
        resourceName,
        surgeonId,
        startDate: new Date(date),
        startTime,
        endTime,
        totalCapacity: totalCapacity || 1,
        isBlocked: isBlocked || false,
        blockReason,
        recurrenceRule,
        bufferBefore: bufferBefore || 0,
        bufferAfter: bufferAfter || 0,
        notes,
      });

      return NextResponse.json({ availabilities: slots }, { status: 201 });
    }

    // Create single slot
    const availability = await prisma.hospitalAvailability.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        resourceType,
        resourceId,
        resourceName,
        surgeonId,
        date: new Date(date),
        startTime,
        endTime,
        totalCapacity: totalCapacity || 1,
        availableCapacity: totalCapacity || 1,
        isAvailable: !isBlocked,
        isBlocked: isBlocked || false,
        blockReason,
        isRecurring: false,
        bufferBefore: bufferBefore || 0,
        bufferAfter: bufferAfter || 0,
        notes,
      },
      include: {
        surgeon: true,
      },
    });

    return NextResponse.json({ availability }, { status: 201 });
  } catch (error) {
    console.error('Error creating availability:', error);
    return NextResponse.json(
      { error: 'Failed to create availability' },
      { status: 500 }
    );
  }
}

// Helper function to create recurring slots
async function createRecurringSlots(params: any) {
  const {
    hospitalId,
    resourceType,
    resourceId,
    resourceName,
    surgeonId,
    startDate,
    startTime,
    endTime,
    totalCapacity,
    isBlocked,
    blockReason,
    recurrenceRule,
    bufferBefore,
    bufferAfter,
    notes,
  } = params;

  const { frequency, daysOfWeek, endDate, count } = recurrenceRule;
  const slots = [];
  const patternId = `pattern_${Date.now()}`;

  let currentDate = new Date(startDate);
  const finalEndDate = endDate ? new Date(endDate) : new Date(startDate);
  finalEndDate.setMonth(finalEndDate.getMonth() + 6); // Max 6 months

  let createdCount = 0;
  const maxCount = count || 100; // Max 100 occurrences

  while (currentDate <= finalEndDate && createdCount < maxCount) {
    let shouldCreate = false;

    if (frequency === 'DAILY') {
      shouldCreate = true;
    } else if (frequency === 'WEEKLY' && daysOfWeek) {
      const dayOfWeek = currentDate.getDay();
      shouldCreate = daysOfWeek.includes(dayOfWeek);
    } else if (frequency === 'MONTHLY') {
      shouldCreate = currentDate.getDate() === startDate.getDate();
    }

    if (shouldCreate) {
      const slot = await prisma.hospitalAvailability.create({
        data: {
          hospitalId,
          resourceType,
          resourceId,
          resourceName,
          surgeonId,
          date: new Date(currentDate),
          startTime,
          endTime,
          totalCapacity,
          availableCapacity: totalCapacity,
          isAvailable: !isBlocked,
          isBlocked,
          blockReason,
          isRecurring: true,
          recurrenceRule: JSON.stringify(recurrenceRule),
          parentPatternId: patternId,
          bufferBefore,
          bufferAfter,
          notes,
        },
      });
      slots.push(slot);
      createdCount++;
    }

    // Move to next day
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return slots;
}

