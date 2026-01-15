import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import crypto from 'crypto';

// GET /api/hospital/communication/video - List video consultations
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
    const upcoming = searchParams.get('upcoming');

    const where: any = { hospitalId: hospitalUser.hospitalId };
    
    if (status) where.status = status;
    
    if (upcoming === 'true') {
      where.scheduledAt = { gte: new Date() };
      where.status = 'SCHEDULED';
    }

    const consultations = await prisma.videoConsultation.findMany({
      where,
      include: {
        case: {
          include: {
            patient: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
      },
      orderBy: { scheduledAt: 'asc' },
    });

    return NextResponse.json({ consultations });
  } catch (error) {
    console.error('Error fetching consultations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch consultations' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/communication/video - Schedule video consultation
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
      caseId,
      patientId,
      doctorId,
      scheduledAt,
      duration,
      provider,
      preConsultNotes,
      recordingConsent,
    } = data;

    if (!patientId || !scheduledAt) {
      return NextResponse.json(
        { error: 'Patient ID and scheduled time are required' },
        { status: 400 }
      );
    }

    // Generate meeting link (simplified - in production use actual video SDK)
    const meetingId = crypto.randomBytes(16).toString('hex');
    const meetingLink = `https://meet.jitsi.si/${meetingId}`;

    const consultation = await prisma.videoConsultation.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        caseId,
        patientId,
        doctorId,
        scheduledAt: new Date(scheduledAt),
        duration: duration || 30,
        meetingLink,
        meetingId,
        provider: provider || 'JITSI',
        preConsultNotes,
        recordingConsent: recordingConsent || false,
        createdBy: session.user.id,
      },
      include: {
        case: {
          include: {
            patient: true,
          },
        },
      },
    });

    // Create notification for patient
    await prisma.notification.create({
      data: {
        userId: patientId,
        type: 'APPOINTMENT',
        title: 'Video Consultation Scheduled',
        message: `Your video consultation is scheduled for ${new Date(
          scheduledAt
        ).toLocaleString()}`,
        link: `/patient/consultations/${consultation.id}`,
      },
    });

    return NextResponse.json({ consultation }, { status: 201 });
  } catch (error) {
    console.error('Error creating consultation:', error);
    return NextResponse.json(
      { error: 'Failed to create consultation' },
      { status: 500 }
    );
  }
}

