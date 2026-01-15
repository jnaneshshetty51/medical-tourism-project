import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/surgeons/[id] - Get specific surgeon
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

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const surgeon = await prisma.surgeon.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
      include: {
        availabilities: {
          where: {
            date: {
              gte: new Date(),
            },
          },
          orderBy: { date: 'asc' },
          take: 10,
        },
        bookings: {
          orderBy: { bookingDate: 'desc' },
          take: 10,
        },
      },
    });

    if (!surgeon) {
      return NextResponse.json({ error: 'Surgeon not found' }, { status: 404 });
    }

    // Parse JSON fields
    const surgeonData = {
      ...surgeon,
      languages: surgeon.languages ? JSON.parse(surgeon.languages) : [],
      workingDays: surgeon.workingDays ? JSON.parse(surgeon.workingDays) : [],
      workingHours: surgeon.workingHours
        ? JSON.parse(surgeon.workingHours)
        : null,
    };

    return NextResponse.json({ surgeon: surgeonData });
  } catch (error) {
    console.error('Error fetching surgeon:', error);
    return NextResponse.json(
      { error: 'Failed to fetch surgeon' },
      { status: 500 }
    );
  }
}

// PUT /api/hospital/surgeons/[id] - Update surgeon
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
    const existingSurgeon = await prisma.surgeon.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!existingSurgeon) {
      return NextResponse.json({ error: 'Surgeon not found' }, { status: 404 });
    }

    const data = await request.json();

    const {
      name,
      specialization,
      qualifications,
      experience,
      email,
      phone,
      licenseNumber,
      bio,
      languages,
      workingDays,
      workingHours,
      isActive,
    } = data;

    const surgeon = await prisma.surgeon.update({
      where: { id },
      data: {
        name,
        specialization,
        qualifications,
        experience: experience !== undefined ? parseInt(experience) : undefined,
        email,
        phone,
        licenseNumber,
        bio,
        languages: languages ? JSON.stringify(languages) : undefined,
        workingDays: workingDays ? JSON.stringify(workingDays) : undefined,
        workingHours: workingHours ? JSON.stringify(workingHours) : undefined,
        isActive,
      },
    });

    return NextResponse.json({ surgeon });
  } catch (error) {
    console.error('Error updating surgeon:', error);
    return NextResponse.json(
      { error: 'Failed to update surgeon' },
      { status: 500 }
    );
  }
}

// DELETE /api/hospital/surgeons/[id] - Delete surgeon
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
    const surgeon = await prisma.surgeon.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!surgeon) {
      return NextResponse.json({ error: 'Surgeon not found' }, { status: 404 });
    }

    // Soft delete
    await prisma.surgeon.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting surgeon:', error);
    return NextResponse.json(
      { error: 'Failed to delete surgeon' },
      { status: 500 }
    );
  }
}

