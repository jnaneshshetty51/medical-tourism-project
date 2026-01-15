import { Router, Response } from 'express';
import { authenticate, requirePatient, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { logCaseHistory, sendEmail, createNotification } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * POST /api/patient/quotes/:id/request-revision
 * Patient requests a revision to a quote
 */
router.post('/:id/request-revision', authenticate, requirePatient, async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;
        const { reason } = req.body;

        if (!reason || !reason.trim()) {
            return res.status(400).json({ error: 'Revision reason is required' });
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

        // Check if quote can be revised (not already accepted/rejected or already has pending revision)
        if (quote.status === 'ACCEPTED') {
            return res.status(400).json({ error: 'Cannot request revision for an accepted quote' });
        }

        // Update quote with revision request
        const updatedQuote = await prisma.quote.update({
            where: { id },
            data: {
                revisionRequested: true,
                revisionRequestReason: reason,
            },
        });

        // Create history entry
        await logCaseHistory(
            quote.caseId,
            'QUOTE_REVISION_REQUESTED',
            `Revision requested for quote #${id.slice(0, 8)}: ${reason}`,
            req.user.id
        );

        // Notify assigned staff about revision request
        if (quote.case.assignedTo?.email) {
            const emailHtml = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: linear-gradient(135deg, #f59e0b, #f97316); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                        .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b; }
                        .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>Quote Revision Requested</h1>
                        </div>
                        <div class="content">
                            <p>Hi ${quote.case.assignedTo.name},</p>
                            <p>A patient has requested a revision to a quote for case ${quote.caseId.slice(0, 8)}.</p>
                            <div class="info-box">
                                <p><strong>Quote Details:</strong></p>
                                <p>Procedure: ${quote.procedureName}</p>
                                ${quote.hospital?.name ? `<p>Hospital: ${quote.hospital.name}</p>` : ''}
                                <p>Amount: ${quote.currency} ${quote.costMin.toLocaleString()} - ${quote.costMax.toLocaleString()}</p>
                                <p><strong>Revision Request:</strong></p>
                                <p>${reason}</p>
                            </div>
                            <p style="text-align: center;">
                                <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/cases/${quote.caseId}" class="button">View Case</a>
                            </p>
                            <p>Please review the revision request and update the quote accordingly.</p>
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
                subject: `Quote Revision Requested - ${quote.procedureName}`,
                html: emailHtml,
            }).catch((err) => console.error('Failed to send revision request email:', err));

            // Create in-app notification
            await createNotification({
                userId: quote.case.assignedTo.id,
                type: 'QUOTE',
                title: 'Quote Revision Requested',
                message: `Patient ${quote.case.patient.name} has requested a revision for quote #${id.slice(0, 8)}: ${reason}`,
                link: `/admin/cases/${quote.caseId}`,
                priority: 'NORMAL',
                category: 'QUOTE_UPDATE',
                metadata: {
                    quoteId: id,
                    caseId: quote.caseId,
                    action: 'revision_requested',
                    reason,
                },
            }).catch((err) => console.error('Error creating notification:', err));
        }

        res.json({
            success: true,
            quote: updatedQuote,
            message: 'Revision request submitted successfully. Our team will review and update the quote.',
        });
    } catch (error: any) {
        console.error('Error requesting quote revision:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
