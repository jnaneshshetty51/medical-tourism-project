import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/pricing/geo - Get geo-based pricing rules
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

    const geoPricings = await prisma.geoPricing.findMany({
      where: {
        hospitalId: hospitalUser.hospitalId,
        isActive: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Parse JSON fields
    const geoPricingsData = geoPricings.map((gp) => ({
      ...gp,
      continents: gp.continents ? JSON.parse(gp.continents) : [],
    }));

    return NextResponse.json({ geoPricings: geoPricingsData });
  } catch (error) {
    console.error('Error fetching geo pricing:', error);
    return NextResponse.json({ error: 'Failed to fetch geo pricing' }, { status: 500 });
  }
}

// POST /api/hospital/pricing/geo - Create geo-based pricing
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
      country,
      region,
      continents,
      treatmentType,
      adjustmentType,
      adjustmentValue,
      reason,
      validFrom,
      validUntil,
    } = data;

    if (!adjustmentType || !adjustmentValue) {
      return NextResponse.json(
        { error: 'Adjustment type and value are required' },
        { status: 400 }
      );
    }

    const geoPricing = await prisma.geoPricing.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        country,
        region,
        continents: continents ? JSON.stringify(continents) : null,
        treatmentType,
        adjustmentType,
        adjustmentValue: parseFloat(adjustmentValue),
        reason,
        validFrom: validFrom ? new Date(validFrom) : new Date(),
        validUntil: validUntil ? new Date(validUntil) : null,
      },
    });

    return NextResponse.json({ geoPricing }, { status: 201 });
  } catch (error) {
    console.error('Error creating geo pricing:', error);
    return NextResponse.json({ error: 'Failed to create geo pricing' }, { status: 500 });
  }
}

