import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET /api/patient/quotes/compare?caseId=xxx - Get comparison view for patient
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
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

    // Verify case ownership
    const caseRecord = await prisma.case.findFirst({
      where: {
        id: caseId,
        patientId: session.user.id,
      },
    });

    if (!caseRecord) {
      return NextResponse.json(
        { error: 'Case not found or access denied' },
        { status: 404 }
      );
    }

    // Build filter
    const where: any = {
      caseId,
    };

    if (comparisonKey) {
      where.comparisonKey = comparisonKey;
    } else {
      // Get quotes that are part of a comparison
      where.comparisonKey = { not: null };
    }

    const quotes = await prisma.quote.findMany({
      where,
      include: {
        hospital: {
          select: {
            id: true,
            name: true,
            city: true,
            logo: true,
          },
        },
      },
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

    return NextResponse.json({ quotes: quotesData, case: caseRecord });
  } catch (error) {
    console.error('Error fetching comparative quotes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comparative quotes' },
      { status: 500 }
    );
  }
}

// POST /api/patient/quotes/compare/select - Patient selects a quote
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const { quoteId, selectedAddons } = data;

    if (!quoteId) {
      return NextResponse.json(
        { error: 'Quote ID is required' },
        { status: 400 }
      );
    }

    // Get quote and verify access
    const quote = await prisma.quote.findFirst({
      where: {
        id: quoteId,
      },
      include: {
        case: true,
      },
    });

    if (!quote) {
      return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
    }

    if (quote.case.patientId !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Update the selected quote
    const updatedQuote = await prisma.quote.update({
      where: { id: quoteId },
      data: {
        status: 'ACCEPTED',
        acceptedAt: new Date(),
      },
    });

    // Reject other quotes with the same comparison key
    if (quote.comparisonKey) {
      await prisma.quote.updateMany({
        where: {
          comparisonKey: quote.comparisonKey,
          id: { not: quoteId },
          status: 'PENDING',
        },
        data: {
          status: 'REJECTED',
          rejectedAt: new Date(),
        },
      });
    }

    // Update case status
    await prisma.case.update({
      where: { id: quote.caseId },
      data: {
        status: 'QUOTE_SHARED',
      },
    });

    // Create case history
    await prisma.caseHistory.create({
      data: {
        caseId: quote.caseId,
        action: 'QUOTE_ACCEPTED',
        details: `Patient accepted ${quote.packageName || 'quote'} package`,
        performedBy: session.user.id,
      },
    });

    return NextResponse.json({ quote: updatedQuote });
  } catch (error) {
    console.error('Error selecting quote:', error);
    return NextResponse.json(
      { error: 'Failed to select quote' },
      { status: 500 }
    );
  }
}

