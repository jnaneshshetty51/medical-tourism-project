import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// PUT /api/hospital/availability/[id] - Update availability slot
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

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Verify ownership
    const existing = await prisma.hospitalAvailability.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Availability slot not found' },
        { status: 404 }
      );
    }

    const data = await request.json();

    const {
      startTime,
      endTime,
      totalCapacity,
      isAvailable,
      isBlocked,
      blockReason,
      bufferBefore,
      bufferAfter,
      notes,
    } = data;

    const availability = await prisma.hospitalAvailability.update({
      where: { id },
      data: {
        startTime,
        endTime,
        totalCapacity,
        isAvailable,
        isBlocked,
        blockReason,
        bufferBefore,
        bufferAfter,
        notes,
      },
      include: {
        surgeon: true,
        bookings: true,
      },
    });

    return NextResponse.json({ availability });
  } catch (error) {
    console.error('Error updating availability:', error);
    return NextResponse.json(
      { error: 'Failed to update availability' },
      { status: 500 }
    );
  }
}

// DELETE /api/hospital/availability/[id] - Delete availability slot
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    // Verify ownership
    const availability = await prisma.hospitalAvailability.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
      include: {
        bookings: {
          where: {
            status: {
              in: ['CONFIRMED', 'IN_PROGRESS'],
            },
          },
        },
      },
    });

    if (!availability) {
      return NextResponse.json(
        { error: 'Availability slot not found' },
        { status: 404 }
      );
    }

    // Check if there are active bookings
    if (availability.bookings.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete availability slot with active bookings' },
        { status: 400 }
      );
    }

    await prisma.hospitalAvailability.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting availability:', error);
    return NextResponse.json(
      { error: 'Failed to delete availability' },
      { status: 500 }
    );
  }
}

