import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/surgeons/[id]/metrics - Get surgeon performance metrics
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

    // Get all bookings for this surgeon
    const allBookings = await prisma.resourceBooking.findMany({
      where: {
        surgeonId: id,
        hospitalId: hospitalUser.hospitalId,
      },
      include: {
        case: {
          select: {
            id: true,
            referenceNumber: true,
            treatmentType: true,
          },
        },
      },
      orderBy: { bookingDate: 'desc' },
    });

    // Get available slots for this surgeon
    const availableSlots = await prisma.hospitalAvailability.count({
      where: {
        surgeonId: id,
        hospitalId: hospitalUser.hospitalId,
        isAvailable: true,
        isBlocked: false,
        date: {
          gte: new Date(),
        },
      },
    });

    // Calculate metrics
    const totalBookings = allBookings.length;
    const activeBookings = allBookings.filter(
      (b) => b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS'
    ).length;
    const completedBookings = allBookings.filter(
      (b) => b.status === 'COMPLETED'
    ).length;

    // Get satisfaction rating from reviews (if available)
    // For now, we'll use the surgeon's averageRating or calculate from case reviews
    let satisfactionRating: number | null = surgeon.averageRating || null;

    // Try to get rating from case reviews
    const completedCases = await prisma.case.findMany({
      where: {
        resourceBookings: {
          some: {
            surgeonId: id,
            status: 'COMPLETED',
          },
        },
        review: {
          isNot: null,
        },
      },
      include: {
        review: {
          select: {
            ratingHospital: true,
            ratingService: true,
          },
        },
      },
    });

    if (completedCases.length > 0) {
      const ratings = completedCases
        .map((c) => {
          if (!c.review) return null;
          return (c.review.ratingHospital + c.review.ratingService) / 2;
        })
        .filter((r): r is number => r !== null && r !== undefined);

      if (ratings.length > 0) {
        satisfactionRating = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
      }
    }

    // Get recent bookings (last 10) with simplified structure
    const recentBookings = allBookings.slice(0, 10).map((b) => ({
      id: b.id,
      createdAt: b.createdAt.toISOString(),
      treatmentType: b.case?.treatmentType || b.procedureType || 'N/A',
      bookingReference: b.case?.referenceNumber || `BK-${b.id.substring(0, 8).toUpperCase()}`,
    }));

    return NextResponse.json({
      totalBookings,
      activeBookings,
      completedBookings,
      availableSlots,
      satisfactionRating,
      recentBookings,
    });
  } catch (error) {
    console.error('Error fetching surgeon metrics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch surgeon metrics' },
      { status: 500 }
    );
  }
}
