import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/pricing/loyalty - Get loyalty discounts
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

    const loyaltyDiscounts = await prisma.loyaltyDiscount.findMany({
      where: {
        hospitalId: hospitalUser.hospitalId,
        isActive: true,
      },
      orderBy: { minCases: 'asc' },
    });

    // Parse JSON fields
    const discountsData = loyaltyDiscounts.map((ld) => ({
      ...ld,
      patientTypes: ld.patientTypes ? JSON.parse(ld.patientTypes) : [],
      applicableTo: ld.applicableTo ? JSON.parse(ld.applicableTo) : [],
    }));

    return NextResponse.json({ discounts: discountsData });
  } catch (error) {
    console.error('Error fetching loyalty discounts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch loyalty discounts' },
      { status: 500 }
    );
  }
}

// POST /api/hospital/pricing/loyalty - Create loyalty discount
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
      description,
      minCases,
      minRevenue,
      patientTypes,
      discountType,
      discountValue,
      maxDiscount,
      applicableTo,
      validFrom,
      validUntil,
    } = data;

    if (!name || !discountType || !discountValue) {
      return NextResponse.json(
        { error: 'Name, discount type, and value are required' },
        { status: 400 }
      );
    }

    const discount = await prisma.loyaltyDiscount.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        name,
        description,
        minCases: minCases ? parseInt(minCases) : 1,
        minRevenue: minRevenue ? parseFloat(minRevenue) : null,
        patientTypes: patientTypes ? JSON.stringify(patientTypes) : null,
        discountType,
        discountValue: parseFloat(discountValue),
        maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
        applicableTo: applicableTo ? JSON.stringify(applicableTo) : null,
        validFrom: validFrom ? new Date(validFrom) : new Date(),
        validUntil: validUntil ? new Date(validUntil) : null,
      },
    });

    return NextResponse.json({ discount }, { status: 201 });
  } catch (error) {
    console.error('Error creating loyalty discount:', error);
    return NextResponse.json(
      { error: 'Failed to create loyalty discount' },
      { status: 500 }
    );
  }
}

