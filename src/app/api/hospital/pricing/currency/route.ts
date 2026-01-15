import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/hospital/pricing/currency - Get exchange rates
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const fromCurrency = searchParams.get('from');
    const toCurrency = searchParams.get('to');

    const where: any = { isActive: true };
    
    // Add date filter to get current rates
    const now = new Date();
    where.validFrom = { lte: now };
    where.OR = [
      { validUntil: null },
      { validUntil: { gte: now } },
    ];

    if (fromCurrency) where.fromCurrency = fromCurrency;
    if (toCurrency) where.toCurrency = toCurrency;

    const rates = await prisma.currencyRate.findMany({
      where,
      orderBy: { lastUpdated: 'desc' },
    });

    return NextResponse.json({ rates });
  } catch (error) {
    console.error('Error fetching currency rates:', error);
    return NextResponse.json({ error: 'Failed to fetch rates' }, { status: 500 });
  }
}

// POST /api/hospital/pricing/currency - Create/Update exchange rate
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { fromCurrency, toCurrency, rate, source, provider } = data;

    if (!fromCurrency || !toCurrency || !rate) {
      return NextResponse.json(
        { error: 'fromCurrency, toCurrency, and rate are required' },
        { status: 400 }
      );
    }

    // Deactivate old rates for this pair
    await prisma.currencyRate.updateMany({
      where: {
        fromCurrency,
        toCurrency,
        isActive: true,
      },
      data: { isActive: false },
    });

    // Create new rate
    const currencyRate = await prisma.currencyRate.create({
      data: {
        fromCurrency,
        toCurrency,
        rate: parseFloat(rate),
        source: source || 'MANUAL',
        provider,
        lastUpdated: new Date(),
      },
    });

    return NextResponse.json({ rate: currencyRate }, { status: 201 });
  } catch (error) {
    console.error('Error creating currency rate:', error);
    return NextResponse.json({ error: 'Failed to create rate' }, { status: 500 });
  }
}

// POST /api/hospital/pricing/currency/convert - Convert amount
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { amount, fromCurrency, toCurrency, quoteId, caseId } = data;

    if (!amount || !fromCurrency || !toCurrency) {
      return NextResponse.json(
        { error: 'Amount, fromCurrency, and toCurrency are required' },
        { status: 400 }
      );
    }

    // Get current exchange rate
    const now = new Date();
    const rate = await prisma.currencyRate.findFirst({
      where: {
        fromCurrency,
        toCurrency,
        isActive: true,
        validFrom: { lte: now },
        OR: [
          { validUntil: null },
          { validUntil: { gte: now } },
        ],
      },
      orderBy: { lastUpdated: 'desc' },
    });

    if (!rate) {
      return NextResponse.json(
        { error: `Exchange rate not found for ${fromCurrency} to ${toCurrency}` },
        { status: 404 }
      );
    }

    const convertedAmount = parseFloat(amount) * rate.rate;

    // Log conversion
    await prisma.currencyConversionLog.create({
      data: {
        quoteId,
        caseId,
        fromCurrency,
        toCurrency,
        fromAmount: parseFloat(amount),
        toAmount: convertedAmount,
        exchangeRate: rate.rate,
        convertedFor: 'DISPLAY',
        userId: session.user.id,
      },
    });

    return NextResponse.json({
      fromAmount: parseFloat(amount),
      fromCurrency,
      toAmount: convertedAmount,
      toCurrency,
      exchangeRate: rate.rate,
      lastUpdated: rate.lastUpdated,
    });
  } catch (error) {
    console.error('Error converting currency:', error);
    return NextResponse.json({ error: 'Failed to convert currency' }, { status: 500 });
  }
}

