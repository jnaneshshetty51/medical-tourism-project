import { Router, Response } from 'express';
import { authenticate, requirePatient, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * POST /api/patient/quotes/:id/initiate-payment
 * Patient initiates payment for an accepted quote
 */
router.post('/:id/initiate-payment', authenticate, requirePatient, async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id: quoteId } = req.params;
        const { amount, type, label, description } = req.body;

        // Fetch quote and verify ownership
        const quote = await prisma.quote.findUnique({
            where: { id: quoteId },
            include: {
                case: {
                    select: {
                        id: true,
                        patientId: true,
                        treatmentType: true,
                    },
                },
            },
        });

        if (!quote) {
            return res.status(404).json({ error: 'Quote not found' });
        }

        if (quote.case.patientId !== req.user.id) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        if (quote.status !== 'ACCEPTED') {
            return res.status(400).json({ error: 'Quote must be accepted before initiating payment' });
        }

        // Calculate payment amount (default to quote average, or use provided amount)
        const paymentAmount = amount
            ? parseFloat(amount)
            : (quote.costMin + quote.costMax) / 2;

        if (paymentAmount > quote.costMax) {
            return res.status(400).json({ error: 'Payment amount cannot exceed quote maximum' });
        }

        // Create payment request
        const payment = await prisma.payment.create({
            data: {
                caseId: quote.case.id,
                amount: paymentAmount,
                currency: quote.currency,
                label: label || `Payment for ${quote.procedureName}`,
                type: type || 'booking_advance',
                description:
                    description ||
                    `Payment for quote: ${quote.procedureName} at ${quote.hospitalId ? 'selected hospital' : 'TBD'}`,
                status: 'PENDING',
            },
        });

        res.json({
            success: true,
            payment,
            message: 'Payment request created. You can now proceed to pay.',
        });
    } catch (error: any) {
        console.error('Error initiating payment from quote:', error);
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
});

export default router;
