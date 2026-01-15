import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/surgeons - List all surgeons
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
    const specialization = searchParams.get('specialization');
    const isActive = searchParams.get('isActive');

    // Build filter
    const where: any = {
      hospitalId: hospitalUser.hospitalId,
    };

    if (specialization) {
      where.specialization = specialization;
    }

    if (isActive !== null && isActive !== undefined && isActive !== '') {
      where.isActive = isActive === 'true';
    }

    const surgeons = await prisma.surgeon.findMany({
      where,
      include: {
        _count: {
          select: {
            availabilities: true,
            bookings: true,
          },
        },
      },
      orderBy: [
        { isActive: 'desc' },
        { name: 'asc' },
      ],
    });

    // Parse JSON fields
    const surgeonsData = surgeons.map((surgeon) => ({
      ...surgeon,
      languages: surgeon.languages ? JSON.parse(surgeon.languages) : [],
      workingDays: surgeon.workingDays ? JSON.parse(surgeon.workingDays) : [],
      workingHours: surgeon.workingHours
        ? JSON.parse(surgeon.workingHours)
        : null,
    }));

    return NextResponse.json({ surgeons: surgeonsData });
  } catch (error) {
    console.error('Error fetching surgeons:', error);
    return NextResponse.json(
      { error: 'Failed to fetch surgeons' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/surgeons - Create new surgeon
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
    } = data;

    // Validation
    if (!name || !specialization) {
      return NextResponse.json(
        { error: 'Name and specialization are required' },
        { status: 400 }
      );
    }

    const surgeon = await prisma.surgeon.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        name,
        specialization,
        qualifications,
        experience: experience ? parseInt(experience) : null,
        email,
        phone,
        licenseNumber,
        bio,
        languages: languages ? JSON.stringify(languages) : null,
        workingDays: workingDays ? JSON.stringify(workingDays) : null,
        workingHours: workingHours ? JSON.stringify(workingHours) : null,
      },
    });

    return NextResponse.json({ surgeon }, { status: 201 });
  } catch (error) {
    console.error('Error creating surgeon:', error);
    return NextResponse.json(
      { error: 'Failed to create surgeon' },
      { status: 500 }
    );
  }
}

