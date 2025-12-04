import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// POST /api/admin/quotes/compare - Create comparative quotes
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { caseId, hospitalId, quotes } = body;

    if (!caseId || !hospitalId || !quotes || !Array.isArray(quotes)) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify case exists
    const caseExists = await prisma.case.findUnique({
      where: { id: caseId },
    });

    if (!caseExists) {
      return NextResponse.json(
        { error: 'Case not found' },
        { status: 404 }
      );
    }

    // Create all quotes with comparison key
    const comparisonKey = `comparison_${caseId}_${Date.now()}`;
    const createdQuotes = await Promise.all(
      quotes.map((quote: any, index: number) =>
        prisma.quote.create({
          data: {
            caseId,
            hospitalId,
            procedureName: quote.procedureName || caseExists.treatmentType || 'Treatment',
            costMin: quote.costMin,
            costMax: quote.costMax,
            currency: quote.currency || 'USD',
            hospitalStayDays: quote.hospitalStayDays,
            totalStayDays: quote.totalStayDays,
            tier: quote.tier,
            packageName: quote.packageName,
            isRecommended: quote.isRecommended || false,
            badge: quote.badge,
            badgeColor: quote.badgeColor,
            discountPercent: quote.discountPercent,
            originalPrice: quote.originalPrice,
            highlights: quote.highlights ? JSON.stringify(quote.highlights) : null,
            inclusions: quote.inclusions ? JSON.stringify(quote.inclusions) : null,
            exclusions: quote.exclusions ? JSON.stringify(quote.exclusions) : null,
            comparisonKey,
            displayOrder: quote.displayOrder || index,
            status: 'PENDING',
          },
        })
      )
    );

    return NextResponse.json({
      success: true,
      quotes: createdQuotes,
      comparisonKey,
    });
  } catch (error) {
    console.error('Error creating comparative quotes:', error);
    return NextResponse.json(
      { error: 'Failed to create quotes' },
      { status: 500 }
    );
  }
}

// GET /api/admin/quotes/compare - Get comparative quotes for a case
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'STAFF')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const caseId = searchParams.get('caseId');
    const comparisonKey = searchParams.get('comparisonKey');

    if (!caseId && !comparisonKey) {
      return NextResponse.json(
        { error: 'caseId or comparisonKey required' },
        { status: 400 }
      );
    }

    const where: any = {};
    if (comparisonKey) {
      where.comparisonKey = comparisonKey;
    } else if (caseId) {
      where.caseId = caseId;
      where.comparisonKey = { not: null };
    }

    const quotes = await prisma.quote.findMany({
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
          },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });

    return NextResponse.json({ quotes });
  } catch (error) {
    console.error('Error fetching comparative quotes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch quotes' },
      { status: 500 }
    );
  }
}

