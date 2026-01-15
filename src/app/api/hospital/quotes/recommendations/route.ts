import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

// POST /api/hospital/quotes/recommendations - Generate AI recommendations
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
    const { quoteId, treatmentType, patientCountry, basePrice } = data;

    if (!quoteId || !treatmentType || !basePrice) {
      return NextResponse.json(
        { error: 'Quote ID, treatment type, and base price are required' },
        { status: 400 }
      );
    }

    // Get historical data for similar quotes
    const similarQuotes = await prisma.quote.findMany({
      where: {
        hospitalId: hospitalUser.hospitalId,
        procedureName: {
          contains: treatmentType,
        },
        status: { in: ['ACCEPTED', 'REJECTED'] },
      },
      select: {
        costMin: true,
        costMax: true,
        status: true,
        currency: true,
      },
      take: 50,
    });

    // Calculate statistics
    const wonQuotes = similarQuotes.filter((q) => q.status === 'ACCEPTED');
    const winRate = similarQuotes.length > 0 
      ? (wonQuotes.length / similarQuotes.length) * 100 
      : 50;

    const prices = similarQuotes.map((q) => (q.costMin + q.costMax) / 2);
    const avgPrice = prices.length > 0 
      ? prices.reduce((a, b) => a + b, 0) / prices.length 
      : basePrice;

    // Simple AI-based recommendation logic
    const priceVariation = basePrice / avgPrice;
    let suggestedPrice = basePrice;
    let competitiveScore = 50;
    let winProbability = winRate;

    if (priceVariation > 1.2) {
      // Too expensive
      suggestedPrice = avgPrice * 1.1;
      competitiveScore = 30;
      winProbability = Math.max(winRate * 0.7, 20);
    } else if (priceVariation < 0.8) {
      // Too cheap
      suggestedPrice = avgPrice * 0.95;
      competitiveScore = 70;
      winProbability = Math.min(winRate * 1.2, 80);
    } else {
      // Good price
      competitiveScore = 80;
      winProbability = Math.min(winRate * 1.1, 85);
    }

    const pricePosition = 
      priceVariation > 1.15 ? 'PREMIUM' :
      priceVariation < 0.85 ? 'LOWER' :
      'COMPETITIVE';

    // Recommended inclusions based on treatment type
    const recommendedInclusions = [
      'Airport transfers',
      'Post-surgery follow-ups',
      'Medications for recovery period',
      'Medical interpreter services',
    ];

    // Upsell suggestions
    const upsellSuggestions = [
      'Premium room upgrade',
      'Extended recovery stay',
      'Concierge medical services',
      'Travel insurance package',
    ];

    const factors = {
      historicalWinRate: winRate.toFixed(1) + '%',
      avgMarketPrice: avgPrice.toFixed(0),
      pricePosition,
      competitorComparison: 'Based on ' + similarQuotes.length + ' similar quotes',
    };

    // Create recommendation record
    const recommendation = await prisma.quoteRecommendation.create({
      data: {
        quoteId,
        hospitalId: hospitalUser.hospitalId,
        suggestedPrice,
        confidence: 0.75, // Fixed confidence for now
        winProbability,
        competitiveScore,
        recommendedInclusions: JSON.stringify(recommendedInclusions),
        upsellSuggestions: JSON.stringify(upsellSuggestions),
        avgCompetitorPrice: avgPrice,
        pricePosition,
        similarQuotesCount: similarQuotes.length,
        similarQuotesWonRate: winRate,
        factors: JSON.stringify(factors),
      },
    });

    // Parse JSON fields
    const recommendationWithParsed = {
      ...recommendation,
      recommendedInclusions: JSON.parse(recommendation.recommendedInclusions || '[]'),
      upsellSuggestions: JSON.parse(recommendation.upsellSuggestions || '[]'),
      factors: JSON.parse(recommendation.factors || '{}'),
    };

    return NextResponse.json({ recommendation: recommendationWithParsed }, { status: 201 });
  } catch (error) {
    console.error('Error generating recommendation:', error);
    return NextResponse.json(
      { error: 'Failed to generate recommendation' },
      { status: 500 }
    );
  }
}

// GET /api/hospital/quotes/recommendations - Get recommendations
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
    const quoteId = searchParams.get('quoteId');

    const where: any = {
      hospitalId: hospitalUser.hospitalId,
    };

    if (quoteId) where.quoteId = quoteId;

    const recommendations = await prisma.quoteRecommendation.findMany({
      where,
      include: {
        quote: {
          include: {
            case: {
              include: {
                patient: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    // Parse JSON fields
    const recommendationsWithParsed = recommendations.map((rec) => ({
      ...rec,
      recommendedInclusions: rec.recommendedInclusions ? JSON.parse(rec.recommendedInclusions) : [],
      upsellSuggestions: rec.upsellSuggestions ? JSON.parse(rec.upsellSuggestions) : [],
      factors: rec.factors ? JSON.parse(rec.factors) : {},
    }));

    return NextResponse.json({ recommendations: recommendationsWithParsed });
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recommendations' },
      { status: 500 }
    );
  }
}

