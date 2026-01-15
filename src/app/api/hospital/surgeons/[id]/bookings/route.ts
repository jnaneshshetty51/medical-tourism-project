import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/surgeons/[id]/bookings - Get surgeon bookings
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

    // Verify surgeon belongs to hospital
    const surgeon = await prisma.surgeon.findFirst({
      where: {
        id,
        hospitalId: hospitalUser.hospitalId,
      },
    });

    if (!surgeon) {
      return NextResponse.json({ error: 'Surgeon not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Build filter
    const where: any = {
      surgeonId: id,
      hospitalId: hospitalUser.hospitalId,
    };

    if (status) {
      where.status = status;
    }

    if (startDate || endDate) {
      where.bookingDate = {};
      if (startDate) {
        where.bookingDate.gte = new Date(startDate);
      }
      if (endDate) {
        where.bookingDate.lte = new Date(endDate);
      }
    }

    const bookings = await prisma.resourceBooking.findMany({
      where,
      include: {
        case: {
          select: {
            id: true,
            caseReference: true,
            treatmentType: true,
            patient: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: { bookingDate: 'desc' },
      take: 100,
    });

    const bookingsData = bookings.map((booking) => ({
      id: booking.id,
      bookingDate: booking.bookingDate.toISOString(),
      startTime: booking.startTime,
      endTime: booking.endTime,
      status: booking.status,
      procedureType: booking.procedureType,
      case: booking.case
        ? {
            id: booking.case.id,
            caseReference: booking.case.caseReference,
            treatmentType: booking.case.treatmentType || '',
            patient: {
              name: booking.case.patient.name,
            },
          }
        : undefined,
    }));

    return NextResponse.json({ bookings: bookingsData });
  } catch (error) {
    console.error('Error fetching surgeon bookings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch surgeon bookings' },
      { status: 500 }
    );
  }
}
