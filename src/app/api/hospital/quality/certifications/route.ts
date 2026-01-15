import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/quality/certifications - Get certifications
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

    const certifications = await prisma.certification.findMany({
      where: { hospitalId: hospitalUser.hospitalId },
      orderBy: [
        { displayOrder: 'asc' },
        { dateIssued: 'desc' },
      ],
    });

    // Check for expiring certifications (within 60 days)
    const now = new Date();
    const certificationsWithStatus = certifications.map((cert) => ({
      ...cert,
      isExpiring:
        cert.expiryDate &&
        new Date(cert.expiryDate) < new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
      isExpired: cert.expiryDate && new Date(cert.expiryDate) < now,
    }));

    return NextResponse.json({ certifications: certificationsWithStatus });
  } catch (error) {
    console.error('Error fetching certifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch certifications' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/quality/certifications - Create certification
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
      name,
      issuingBody,
      certificateNumber,
      dateIssued,
      expiryDate,
      certificateUrl,
      verificationUrl,
      description,
      scope,
      displayOnProfile,
    } = data;

    if (!name || !issuingBody || !dateIssued) {
      return NextResponse.json(
        { error: 'Name, issuing body, and date issued are required' },
        { status: 400 }
      );
    }

    const certification = await prisma.certification.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        name,
        issuingBody,
        certificateNumber,
        dateIssued: new Date(dateIssued),
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        certificateUrl,
        verificationUrl,
        description,
        scope,
        displayOnProfile: displayOnProfile !== false,
      },
    });

    return NextResponse.json({ certification }, { status: 201 });
  } catch (error) {
    console.error('Error creating certification:', error);
    return NextResponse.json(
      { error: 'Failed to create certification' },
      { status: 500 }
    );
  }
}

