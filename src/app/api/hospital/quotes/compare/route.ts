import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// POST /api/hospital/quotes/compare - Generate comparative quotes (3 tiers)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
      include: { hospital: true },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const data = await request.json();
    const { caseId, quotes: quotesData } = data;

    // Validation
    if (!caseId || !quotesData || quotesData.length === 0) {
      return NextResponse.json(
        { error: 'Case ID and quotes data are required' },
        { status: 400 }
      );
    }

    // Verify case assignment
    const caseAssignment = await prisma.caseHospitalAssignment.findFirst({
      where: {
        caseId,
        hospitalId: hospitalUser.hospitalId,
      },
      include: {
        case: true,
      },
    });

    if (!caseAssignment) {
      return NextResponse.json(
        { error: 'Case not assigned to this hospital' },
        { status: 404 }
      );
    }

    // Generate a comparison key to group these quotes
    const comparisonKey = `compare_${Date.now()}`;

    // Create all quotes with the same comparison key
    const createdQuotes = await Promise.all(
      quotesData.map(async (quoteData: any, index: number) => {
        return prisma.quote.create({
          data: {
            caseId,
            hospitalId: hospitalUser.hospitalId,
            procedureName: quoteData.procedureName,
            currency: quoteData.currency || 'USD',
            costMin: parseFloat(quoteData.costMin),
            costMax: parseFloat(quoteData.costMax),
            hospitalStayDays: quoteData.hospitalStayDays,
            totalStayDays: quoteData.totalStayDays,
            roomType: quoteData.roomType,
            inclusions: quoteData.inclusions
              ? JSON.stringify(quoteData.inclusions)
              : null,
            exclusions: quoteData.exclusions
              ? JSON.stringify(quoteData.exclusions)
              : null,
            notes: quoteData.notes,
            termsAndConditions: quoteData.termsAndConditions,
            costBreakdown: quoteData.costBreakdown
              ? JSON.stringify(quoteData.costBreakdown)
              : null,
            validUntil: quoteData.validUntil
              ? new Date(quoteData.validUntil)
              : null,
            
            // Comparison fields
            tier: quoteData.tier || 'STANDARD',
            packageName: quoteData.packageName,
            badge: quoteData.badge,
            badgeColor: quoteData.badgeColor,
            displayOrder: quoteData.displayOrder !== undefined ? quoteData.displayOrder : index,
            isRecommended: quoteData.isRecommended || false,
            isPreferred: quoteData.isPreferred || false,
            
            // Pricing
            originalPrice: quoteData.originalPrice
              ? parseFloat(quoteData.originalPrice)
              : null,
            discountPercent: quoteData.discountPercent
              ? parseFloat(quoteData.discountPercent)
              : null,
            discountAmount: quoteData.discountAmount
              ? parseFloat(quoteData.discountAmount)
              : null,
            savingsText: quoteData.savingsText,
            
            // Features
            highlights: quoteData.highlights
              ? JSON.stringify(quoteData.highlights)
              : null,
            addons: quoteData.addons ? JSON.stringify(quoteData.addons) : null,
            comparisonKey,
          },
        });
      })
    );

    // Create case history
    await prisma.caseHistory.create({
      data: {
        caseId,
        action: 'COMPARATIVE_QUOTES_SHARED',
        details: `Shared ${createdQuotes.length} comparative quote options`,
        performedBy: session.user.id,
      },
    });

    // Update case assignment status
    await prisma.caseHospitalAssignment.update({
      where: { id: caseAssignment.id },
      data: {
        status: 'SUBMITTED',
      },
    });

    return NextResponse.json({ quotes: createdQuotes, comparisonKey }, { status: 201 });
  } catch (error) {
    console.error('Error creating comparative quotes:', error);
    return NextResponse.json(
      { error: 'Failed to create comparative quotes' },
      { status: 500 }
    );
  }
}

// GET /api/hospital/quotes/compare?caseId=xxx - Get comparison quotes for a case
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'HOSPITAL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get hospital membership
    const hospitalUser = await prisma.hospitalUser.findUnique({
      where: { userId: session.user.id },
    });

    if (!hospitalUser) {
      return NextResponse.json({ error: 'Hospital not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const caseId = searchParams.get('caseId');
    const comparisonKey = searchParams.get('comparisonKey');

    if (!caseId) {
      return NextResponse.json(
        { error: 'Case ID is required' },
        { status: 400 }
      );
    }

    // Build filter
    const where: any = {
      caseId,
      hospitalId: hospitalUser.hospitalId,
    };

    if (comparisonKey) {
      where.comparisonKey = comparisonKey;
    } else {
      // Get quotes that are part of a comparison
      where.comparisonKey = { not: null };
    }

    const quotes = await prisma.quote.findMany({
      where,
      orderBy: [
        { displayOrder: 'asc' },
        { createdAt: 'desc' },
      ],
    });

    // Parse JSON fields
    const quotesData = quotes.map((quote) => ({
      ...quote,
      inclusions: quote.inclusions ? JSON.parse(quote.inclusions) : [],
      exclusions: quote.exclusions ? JSON.parse(quote.exclusions) : [],
      costBreakdown: quote.costBreakdown
        ? JSON.parse(quote.costBreakdown)
        : null,
      highlights: quote.highlights ? JSON.parse(quote.highlights) : [],
      addons: quote.addons ? JSON.parse(quote.addons) : [],
    }));

    return NextResponse.json({ quotes: quotesData });
  } catch (error) {
    console.error('Error fetching comparative quotes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comparative quotes' },
      { status: 500 }
    );
  }
}

