import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/travel/coordination - Platform-wide travel coordination
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get('hospitalId');
    const status = searchParams.get('status');

    const where: any = {};
    if (hospitalId) where.hospitalId = hospitalId;
    if (status) where.status = status;

    const travelCoordinations = await prisma.travelCoordination.findMany({
      where,
      include: {
        hospital: {
          select: { id: true, name: true },
        },
        case: {
          select: {
            id: true,
            patient: {
              select: { name: true, email: true },
            },
            treatmentType: true,
            destinationCity: true,
          },
        },
      },
      orderBy: { arrivalDate: 'asc' },
    });

    // Get recommended hotels
    const hotels = await prisma.recommendedHotel.findMany({
      where: hospitalId ? { hospitalId } : undefined,
      include: {
        hospital: {
          select: { id: true, name: true },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });

    // Calculate stats
    const stats = {
      total: travelCoordinations.length,
      planning: travelCoordinations.filter(t => t.status === 'PLANNING').length,
      confirmed: travelCoordinations.filter(t => t.status === 'CONFIRMED').length,
      inTransit: travelCoordinations.filter(t => t.status === 'IN_TRANSIT').length,
      arrived: travelCoordinations.filter(t => t.status === 'ARRIVED').length,
      visaPending: travelCoordinations.filter(t => t.visaStatus === 'PENDING').length,
      flightBooked: 0, // travelCoordinations.filter(t => t.flightStatus === 'BOOKED').length,
      hotelBooked: 0, // travelCoordinations.filter(t => t.hotelStatus === 'BOOKED').length,
    };

    return NextResponse.json({
      travelCoordinations,
      hotels,
      stats,
    });
  } catch (error) {
    console.error('Error fetching travel coordination:', error);
    return NextResponse.json(
      { error: 'Failed to fetch travel coordination' },
      { status: 500 }
    );
  }
}

