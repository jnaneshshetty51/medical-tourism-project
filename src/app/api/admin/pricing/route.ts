import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/pricing - Platform-wide currency and pricing management
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const fromCurrency = searchParams.get('fromCurrency') || 'USD';

    // Get currency rates
    const currencyRates = await prisma.currencyRate.findMany({
      where: {
        fromCurrency,
        isActive: true,
        OR: [
          { validUntil: null },
          { validUntil: { gte: new Date() } },
        ],
      },
      orderBy: { lastUpdated: 'desc' },
    });

    // Get geo-based pricing rules
    const geoPricing = await prisma.geoPricing.findMany({
      where: {
        isActive: true,
        OR: [
          { validUntil: null },
          { validUntil: { gte: new Date() } },
        ],
      },
      include: {
        hospital: {
          select: { id: true, name: true },
        },
      },
    });

    // Get pricing rules
    const pricingRules = await prisma.pricingRule.findMany({
      where: {
        isActive: true,
        OR: [
          { validUntil: null },
          { validUntil: { gte: new Date() } },
        ],
      },
      include: {
        hospital: {
          select: { id: true, name: true },
        },
        template: {
          select: { id: true, name: true },
        },
      },
      orderBy: { priority: 'desc' },
    });

    return NextResponse.json({
      currencyRates,
      geoPricing,
      pricingRules,
    });
  } catch (error) {
    console.error('Error fetching pricing data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pricing data' },
      { status: 500 }
    );
  }
}

// POST /api/admin/pricing/currency - Update currency rate
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { fromCurrency, toCurrency, rate, source, provider } = body;

    if (!fromCurrency || !toCurrency || !rate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const currencyRate = await prisma.currencyRate.create({
      data: {
        fromCurrency,
        toCurrency,
        rate: parseFloat(rate),
        source: source || 'MANUAL',
        provider,
        validFrom: new Date(),
      },
    });

    return NextResponse.json({ currencyRate });
  } catch (error) {
    console.error('Error creating currency rate:', error);
    return NextResponse.json(
      { error: 'Failed to create currency rate' },
      { status: 500 }
    );
  }
}

