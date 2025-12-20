import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/team/doctors - Platform-wide doctor management
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const hospitalId = searchParams.get('hospitalId');
    const specialization = searchParams.get('specialization');
    const isAvailable = searchParams.get('isAvailable');

    const where: any = {
      isActive: true,
    };

    if (hospitalId) where.hospitalId = hospitalId;
    if (specialization) where.specialization = specialization;
    if (isAvailable !== null && isAvailable !== '') {
      where.isAvailable = isAvailable === 'true';
    }

    // For assignable doctors, only show verified ones
    const onlyVerified = searchParams.get('onlyVerified') === 'true';
    if (onlyVerified) {
      where.isVerified = true;
      where.verificationStatus = 'VERIFIED';
    }

    const doctors = await prisma.doctor.findMany({
      where,
      include: {
        hospital: {
          select: { id: true, name: true },
        },
        verification: {
          select: {
            status: true,
            credentialScore: true,
            medicalDegreeVerified: true,
            licenseVerified: true,
            specializationVerified: true,
          },
        },
      },
      orderBy: [
        { isAvailable: 'desc' },
        { totalCases: 'desc' },
        { name: 'asc' },
      ],
    });

    return NextResponse.json({ doctors });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    return NextResponse.json(
      { error: 'Failed to fetch doctors' },
      { status: 500 }
    );
  }
}

