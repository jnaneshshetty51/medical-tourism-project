import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { logCaseHistory } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * POST /api/hospital/quotes/compare
 * Generate comparative quotes (3 tiers)
 */
router.post('/compare', authenticate, requireRole(ROLES.HOSPITAL), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Get hospital membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: req.user.id },
            include: { hospital: true },
        });

        if (!hospitalUser) {
            return res.status(404).json({ error: 'Hospital not found' });
        }

        const { caseId, quotes: quotesData } = req.body;

        // Validation
        if (!caseId || !quotesData || quotesData.length === 0) {
            return res.status(400).json({
                error: 'Case ID and quotes data are required',
            });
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
            return res.status(404).json({
                error: 'Case not assigned to this hospital',
            });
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
                        comparisonKey,
                        status: 'PENDING',
                    },
                });
            })
        );

        // Log case history
        await logCaseHistory(
            caseId,
            'COMPARATIVE_QUOTES_SUBMITTED',
            `Hospital submitted ${createdQuotes.length} comparative quote(s) for patient review`,
            req.user.id
        );

        res.status(201).json({
            quotes: createdQuotes,
            comparisonKey,
            message: `Successfully created ${createdQuotes.length} comparative quote(s)`,
        });
    } catch (error: any) {
        console.error('Error creating comparative quotes:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/hospital/quotes/compare
 * Get comparative quotes for a case
 */
router.get('/compare', authenticate, requireRole(ROLES.HOSPITAL), async (req: AuthenticatedRequest, res: Response) => {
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

        const { caseId, comparisonKey } = req.query;

        if (!caseId) {
            return res.status(400).json({ error: 'Case ID is required' });
        }

        const where: any = {
            caseId: caseId as string,
            hospitalId: hospitalUser.hospitalId,
        };

        if (comparisonKey) {
            where.comparisonKey = comparisonKey as string;
        } else {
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
            inclusions: quote.inclusions ? JSON.parse(quote.inclusions as string) : [],
            exclusions: quote.exclusions ? JSON.parse(quote.exclusions as string) : [],
            costBreakdown: quote.costBreakdown
                ? JSON.parse(quote.costBreakdown as string)
                : null,
            highlights: quote.highlights ? JSON.parse(quote.highlights as string) : [],
            addons: quote.addons ? JSON.parse(quote.addons as string) : [],
        }));

        res.json({ quotes: quotesData });
    } catch (error: any) {
        console.error('Error fetching comparative quotes:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
