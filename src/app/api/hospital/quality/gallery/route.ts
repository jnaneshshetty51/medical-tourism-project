import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/quality/gallery - Get before/after gallery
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

    const gallery = await prisma.beforeAfterGallery.findMany({
      where: { hospitalId: hospitalUser.hospitalId },
      orderBy: [
        { displayOrder: 'asc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json({ gallery });
  } catch (error) {
    console.error('Error fetching gallery:', error);
    return NextResponse.json({ error: 'Failed to fetch gallery' }, { status: 500 });
  }
}

// POST /api/hospital/quality/gallery - Add before/after photos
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
      treatmentType,
      treatmentDate,
      beforePhoto,
      afterPhoto,
      daysAfter,
      description,
      hasConsent,
      consentDate,
      consentForm,
    } = data;

    if (!treatmentType || !beforePhoto || !afterPhoto) {
      return NextResponse.json(
        { error: 'Treatment type and photos are required' },
        { status: 400 }
      );
    }

    if (!hasConsent) {
      return NextResponse.json(
        { error: 'Patient consent is required' },
        { status: 400 }
      );
    }

    const item = await prisma.beforeAfterGallery.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        patientId,
        treatmentType,
        treatmentDate: treatmentDate ? new Date(treatmentDate) : null,
        beforePhoto,
        afterPhoto,
        daysAfter,
        description,
        hasConsent,
        consentDate: consentDate ? new Date(consentDate) : null,
        consentForm,
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('Error adding gallery item:', error);
    return NextResponse.json({ error: 'Failed to add gallery item' }, { status: 500 });
  }
}

