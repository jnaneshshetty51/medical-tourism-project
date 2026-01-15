import { Router, Response } from 'express';
import { authenticate, requirePatient, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { logCaseHistory } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/patient/quotes/compare
 * Get comparison view for patient quotes
 */
router.get('/compare', authenticate, requirePatient, async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { caseId, comparisonKey } = req.query;

        if (!caseId) {
            return res.status(400).json({ error: 'Case ID is required' });
        }

        // Verify case ownership
        const caseRecord = await prisma.case.findFirst({
            where: {
                id: caseId as string,
                patientId: req.user.id,
            },
        });

        if (!caseRecord) {
            return res.status(404).json({ error: 'Case not found or access denied' });
        }

        // Build filter
        const where: any = {
            caseId: caseId as string,
        };

        if (comparisonKey) {
            where.comparisonKey = comparisonKey as string;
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
            inclusions: quote.inclusions ? JSON.parse(quote.inclusions as string) : [],
            exclusions: quote.exclusions ? JSON.parse(quote.exclusions as string) : [],
            costBreakdown: quote.costBreakdown
                ? JSON.parse(quote.costBreakdown as string)
                : null,
            highlights: quote.highlights ? JSON.parse(quote.highlights as string) : [],
            addons: quote.addons ? JSON.parse(quote.addons as string) : [],
        }));

        res.json({ quotes: quotesData, case: caseRecord });
    } catch (error: any) {
        console.error('Error fetching comparative quotes:', error);
        res.status(500).json({ error: 'Failed to fetch comparative quotes' });
    }
});

/**
 * POST /api/patient/quotes/compare/select
 * Patient selects a quote from comparison
 */
router.post('/compare/select', authenticate, requirePatient, async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { quoteId, selectedAddons } = req.body;

        if (!quoteId) {
            return res.status(400).json({ error: 'Quote ID is required' });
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
            return res.status(404).json({ error: 'Quote not found' });
        }

        if (quote.case.patientId !== req.user.id) {
            return res.status(403).json({ error: 'Access denied' });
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
        await logCaseHistory(
            quote.caseId,
            'QUOTE_ACCEPTED',
            `Patient accepted ${quote.packageName || 'quote'} package`,
            req.user.id
        );

        res.json({ quote: updatedQuote });
    } catch (error: any) {
        console.error('Error selecting quote:', error);
        res.status(500).json({ error: 'Failed to select quote' });
    }
});

export default router;
