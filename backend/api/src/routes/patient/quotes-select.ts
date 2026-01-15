import { Router, Response } from 'express';
import { authenticate, requirePatient, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { logCaseHistory } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * POST /api/patient/quotes/:id/select
 * Patient marks a quote as preferred or alternative
 */
router.post('/:id/select', authenticate, requirePatient, async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;
        const { isPreferred, isAlternative, selectionOrder } = req.body;

        // Get the quote and verify it belongs to the patient's case
        const quote = await prisma.quote.findUnique({
            where: { id },
            include: {
                case: true,
            },
        });

        if (!quote) {
            return res.status(404).json({ error: 'Quote not found' });
        }

        // Verify the case belongs to the logged-in patient
        if (quote.case.patientId !== req.user.id) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        // If setting as preferred, unset other preferred quotes for this case
        if (isPreferred) {
            await prisma.quote.updateMany({
                where: {
                    caseId: quote.caseId,
                    id: { not: id },
                },
                data: {
                    isPreferred: false,
                },
            });
        }

        // Update quote selection
        const updatedQuote = await prisma.quote.update({
            where: { id },
            data: {
                isPreferred: isPreferred || false,
                isAlternative: isAlternative || false,
                selectionOrder: selectionOrder || null,
            },
        });

        // Create history entry
        const selectionType = isPreferred ? 'preferred' : isAlternative ? 'alternative' : 'unselected';
        await logCaseHistory(
            quote.caseId,
            'QUOTE_SELECTION_UPDATED',
            `Quote #${id.slice(0, 8)} marked as ${selectionType}${selectionOrder ? ` (order: ${selectionOrder})` : ''}`,
            req.user.id
        );

        res.json({ quote: updatedQuote });
    } catch (error: any) {
        console.error('Error updating quote selection:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
