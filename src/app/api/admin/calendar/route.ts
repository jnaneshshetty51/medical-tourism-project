import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/calendar - Platform-wide availability
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get('hospitalId');
    const resourceType = searchParams.get('resourceType');
    const date = searchParams.get('date');

    const where: any = {
      isAvailable: true,
    };

    if (hospitalId) {
      where.hospitalId = hospitalId;
    }

    if (resourceType) {
      where.resourceType = resourceType;
    }

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      where.date = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    const availabilities = await prisma.hospitalAvailability.findMany({
      where,
      include: {
        hospital: {
          select: { id: true, name: true },
        },
        surgeon: {
          select: { id: true, name: true, specialization: true },
        },
        bookings: {
          where: {
            status: { in: ['CONFIRMED', 'IN_PROGRESS'] },
          },
        },
      },
      orderBy: [
        { date: 'asc' },
        { startTime: 'asc' },
      ],
    });

    // Calculate available capacity
    const availabilitiesWithCapacity = availabilities.map((avail) => {
      const bookedCount = avail.bookings.length;
      const availableCapacity = Math.max(0, avail.totalCapacity - bookedCount);

      return {
        id: avail.id,
        resourceType: avail.resourceType,
        resourceName: avail.resourceName,
        date: avail.date.toISOString(),
        startTime: avail.startTime,
        endTime: avail.endTime,
        totalCapacity: avail.totalCapacity,
        availableCapacity,
        isAvailable: avail.isAvailable && availableCapacity > 0,
        hospital: avail.hospital,
        surgeon: avail.surgeon,
      };
    });

    return NextResponse.json({ availabilities: availabilitiesWithCapacity });
  } catch (error) {
    console.error('Error fetching availability:', error);
    return NextResponse.json(
      { error: 'Failed to fetch availability' },
      { status: 500 }
    );
  }
}

