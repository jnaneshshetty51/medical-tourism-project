import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * POST /api/hospital/quotes/recommendations
 * Generate AI recommendations for quote pricing
 */
router.post('/recommendations', authenticate, requireRole(ROLES.HOSPITAL), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: req.user.id },
        });

        if (!hospitalUser) {
            return res.status(404).json({ error: 'Hospital not found' });
        }

        const { quoteId, treatmentType, patientCountry, basePrice } = req.body;

        if (!quoteId || !treatmentType || !basePrice) {
            return res.status(400).json({
                error: 'Quote ID, treatment type, and base price are required',
            });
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
            'Companion accommodation',
        ];

        res.json({
            recommendations: {
                suggestedPrice,
                competitiveScore,
                winProbability: Math.round(winProbability),
                pricePosition,
                marketAverage: avgPrice,
                priceVariation: Math.round(priceVariation * 100),
                historicalWinRate: Math.round(winRate),
                sampleSize: similarQuotes.length,
            },
            inclusions: recommendedInclusions,
            upsells: upsellSuggestions,
            insights: [
                `Based on ${similarQuotes.length} similar quotes, your price is ${pricePosition.toLowerCase()}`,
                `Historical win rate for similar quotes: ${Math.round(winRate)}%`,
                `Recommended price range: $${Math.round(avgPrice * 0.9)} - $${Math.round(avgPrice * 1.1)}`,
            ],
        });
    } catch (error: any) {
        console.error('Error generating recommendations:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/hospital/quotes/recommendations
 * Get historical quote performance data
 */
router.get('/recommendations', authenticate, requireRole(ROLES.HOSPITAL), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: req.user.id },
        });

        if (!hospitalUser) {
            return res.status(404).json({ error: 'Hospital not found' });
        }

        const { treatmentType } = req.query;

        const where: any = {
            hospitalId: hospitalUser.hospitalId,
            status: { in: ['ACCEPTED', 'REJECTED'] },
        };

        if (treatmentType) {
            where.procedureName = {
                contains: treatmentType as string,
            };
        }

        const quotes = await prisma.quote.findMany({
            where,
            select: {
                costMin: true,
                costMax: true,
                status: true,
                procedureName: true,
                createdAt: true,
            },
            take: 100,
            orderBy: { createdAt: 'desc' },
        });

        const stats = {
            total: quotes.length,
            accepted: quotes.filter((q) => q.status === 'ACCEPTED').length,
            rejected: quotes.filter((q) => q.status === 'REJECTED').length,
            winRate: quotes.length > 0
                ? (quotes.filter((q) => q.status === 'ACCEPTED').length / quotes.length) * 100
                : 0,
            avgPrice: quotes.length > 0
                ? quotes.reduce((sum, q) => sum + (q.costMin + q.costMax) / 2, 0) / quotes.length
                : 0,
        };

        res.json({ stats, quotes: quotes.slice(0, 20) });
    } catch (error: any) {
        console.error('Error fetching recommendations data:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
