import { Router, Response } from 'express';
import { authenticate, requirePatient, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { logCaseHistory, sendEmail, createNotification } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * POST /api/patient/quotes/:id/negotiate
 * Patient requests price negotiation for a quote
 */
router.post('/:id/negotiate', authenticate, requirePatient, async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;
        const { reason, requestedAmount } = req.body;

        if (!reason || !reason.trim()) {
            return res.status(400).json({ error: 'Negotiation reason is required' });
        }

        // Get the quote and verify it belongs to the patient's case
        const quote = await prisma.quote.findUnique({
            where: { id },
            include: {
                hospital: {
                    select: { name: true },
                },
                case: {
                    include: {
                        patient: {
                            select: { name: true, email: true },
                        },
                        assignedTo: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });

        if (!quote) {
            return res.status(404).json({ error: 'Quote not found' });
        }

        // Verify the case belongs to the logged-in patient
        if (quote.case.patientId !== req.user.id) {
            return res.status(403).json({ error: 'Forbidden' });
        }

        // Check if quote can be negotiated (not already accepted/rejected)
        if (quote.status === 'ACCEPTED') {
            return res.status(400).json({ error: 'Cannot negotiate an accepted quote' });
        }

        // Validate requested amount if provided
        if (requestedAmount !== undefined) {
            const requested = parseFloat(requestedAmount);
            if (isNaN(requested) || requested <= 0) {
                return res.status(400).json({ error: 'Invalid requested amount' });
            }
            if (requested > quote.costMax) {
                return res.status(400).json({ error: 'Requested amount cannot exceed quote maximum' });
            }
        }

        // Update quote with negotiation request
        const updatedQuote = await prisma.quote.update({
            where: { id },
            data: {
                negotiationRequested: true,
                negotiationReason: reason,
                negotiationAmount: requestedAmount ? parseFloat(requestedAmount) : null,
            },
        });

        // Create history entry
        await logCaseHistory(
            quote.caseId,
            'QUOTE_NEGOTIATION_REQUESTED',
            `Price negotiation requested for quote #${id.slice(0, 8)}${requestedAmount ? `: ${quote.currency} ${parseFloat(requestedAmount).toLocaleString()}` : ''}. Reason: ${reason}`,
            req.user.id
        );

        // Notify assigned staff about negotiation request
        if (quote.case.assignedTo?.email) {
            const requestedAmountText = requestedAmount
                ? `<p><strong>Requested Amount:</strong> ${quote.currency} ${parseFloat(requestedAmount).toLocaleString()}</p>`
                : '';

            const emailHtml = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #8b5cf6, #a78bfa); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                        .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #8b5cf6; }
                        .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Price Negotiation Requested</h1>
                        </div>
                        <div class="content">
                            <p>Hi ${quote.case.assignedTo.name},</p>
                            <p>A patient has requested price negotiation for a quote on case ${quote.caseId.slice(0, 8)}.</p>
                            <div class="info-box">
                                <p><strong>Quote Details:</strong></p>
                                <p>Procedure: ${quote.procedureName}</p>
                                ${quote.hospital?.name ? `<p>Hospital: ${quote.hospital.name}</p>` : ''}
                                <p>Current Quote: ${quote.currency} ${quote.costMin.toLocaleString()} - ${quote.costMax.toLocaleString()}</p>
                                ${requestedAmountText}
                                <p><strong>Negotiation Reason:</strong></p>
                                <p>${reason}</p>
                            </div>
                            <p style="text-align: center;">
                                <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/cases/${quote.caseId}" class="button">View Case</a>
                            </p>
                            <p>Please review the negotiation request and respond accordingly.</p>
                            <p>Best regards,<br>AstraVeda Global Care System</p>
                        </div>
                        <div class="footer">
                            <p>This is an automated email. Please do not reply directly to this message.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            await sendEmail({
                to: quote.case.assignedTo.email,
                subject: `Price Negotiation Requested - ${quote.procedureName}`,
                html: emailHtml,
            }).catch((err) => console.error('Failed to send negotiation request email:', err));

            // Create in-app notification
            await createNotification({
                userId: quote.case.assignedTo.id,
                type: 'QUOTE',
                title: 'Price Negotiation Requested',
                message: `Patient ${quote.case.patient.name} has requested price negotiation for quote #${id.slice(0, 8)}${requestedAmount ? `: ${quote.currency} ${parseFloat(requestedAmount).toLocaleString()}` : ''}`,
                link: `/admin/cases/${quote.caseId}`,
                priority: 'NORMAL',
                category: 'QUOTE_UPDATE',
                metadata: {
                    quoteId: id,
                    caseId: quote.caseId,
                    action: 'negotiation_requested',
                    reason,
                    requestedAmount: requestedAmount ? parseFloat(requestedAmount) : null,
                },
            }).catch((err) => console.error('Error creating notification:', err));
        }

        res.json({
            success: true,
            quote: updatedQuote,
            message: 'Negotiation request submitted successfully. Our team will review and respond shortly.',
        });
    } catch (error: any) {
        console.error('Error requesting quote negotiation:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
