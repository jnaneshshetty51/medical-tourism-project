import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/pricing/rules - Get all pricing rules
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
    const ruleType = searchParams.get('ruleType');
    const isActive = searchParams.get('isActive');

    const where: any = { hospitalId: hospitalUser.hospitalId };
    if (ruleType) where.ruleType = ruleType;
    if (isActive) where.isActive = isActive === 'true';

    const rules = await prisma.pricingRule.findMany({
      where,
      include: {
        template: {
          select: { id: true, name: true },
        },
      },
      orderBy: [
        { priority: 'desc' },
        { updatedAt: 'desc' },
      ],
    });

    // Parse JSON conditions
    const rulesData = rules.map((rule) => ({
      ...rule,
      conditions: rule.conditions ? JSON.parse(rule.conditions) : null,
    }));

    return NextResponse.json({ rules: rulesData });
  } catch (error) {
    console.error('Error fetching pricing rules:', error);
    return NextResponse.json({ error: 'Failed to fetch rules' }, { status: 500 });
  }
}

// POST /api/hospital/pricing/rules - Create pricing rule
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
      ruleType,
      conditions,
      discountType,
      discountValue,
      validFrom,
      validUntil,
      maxUsage,
      priority,
      templateId,
    } = data;

    if (!name || !ruleType || !discountType || !discountValue) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const rule = await prisma.pricingRule.create({
      data: {
        hospitalId: hospitalUser.hospitalId,
        templateId,
        name,
        description,
        ruleType,
        conditions: conditions ? JSON.stringify(conditions) : null,
        discountType,
        discountValue: parseFloat(discountValue),
        validFrom: validFrom ? new Date(validFrom) : null,
        validUntil: validUntil ? new Date(validUntil) : null,
        maxUsage: maxUsage ? parseInt(maxUsage) : null,
        priority: priority || 0,
      },
    });

    return NextResponse.json({ rule }, { status: 201 });
  } catch (error) {
    console.error('Error creating pricing rule:', error);
    return NextResponse.json({ error: 'Failed to create rule' }, { status: 500 });
  }
}

