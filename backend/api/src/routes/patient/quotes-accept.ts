import { Router, Response } from 'express';
import { authenticate, requirePatient, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, logCaseHistory, sendEmail, createNotification, handoffToTravelCoordination } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * POST /api/patient/quotes/:id/accept
 * Patient accepts a quote
 */
router.post('/:id/accept', authenticate, requirePatient, async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { id } = req.params;
        const userId = req.user.id;

            // Get the quote and verify it belongs to the patient's case
            const quote = await prisma.quote.findUnique({
                where: { id },
                include: {
                    hospital: {
                        select: {
                            name: true,
                        },
                    },
                    case: {
                        include: {
                            patient: {
                                select: {
                                    name: true,
                                    email: true,
                                },
                            },
                            assignedTo: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
                            payments: true,
                        },
                    },
                },
            });

            if (!quote) {
                return res.status(404).json({ error: 'Quote not found' });
            }

            // Verify the case belongs to the logged-in patient
            if (quote.case.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            // Validate quote can be accepted
            if (quote.status === 'ACCEPTED') {
                return res.status(400).json({
                    error: 'Quote has already been accepted',
                });
            }

            if (quote.status === 'REJECTED') {
                return res.status(400).json({
                    error: 'Cannot accept a rejected quote. Please request a new quote.',
                });
            }

            // Check if quote is expired
            if (quote.validUntil && new Date(quote.validUntil) < new Date()) {
                return res.status(400).json({
                    error: 'This quote has expired. Please request a new quote.',
                });
            }

            const existingPendingDeposit = quote.case.payments.find(
                (payment) => payment.type === 'booking_advance' && payment.status === 'PENDING'
            );

            const baseAmount = quote.costMin || quote.costMax || 0;
            const depositAmount = baseAmount > 0 ? Number((baseAmount * 0.2).toFixed(2)) : 0;

            // Check if installments are enabled for this quote
            const enableInstallments = baseAmount > 10000; // Enable for amounts > 10000
            const installmentCount = enableInstallments ? 3 : 1; // 3 installments if enabled
            const installmentAmount = enableInstallments
                ? Number((baseAmount / installmentCount).toFixed(2))
                : baseAmount;

            const { updatedQuote, paymentToCollect } = await prisma.$transaction(async (tx) => {
                const updatedQuote = await tx.quote.update({
                    where: { id },
                    data: {
                        status: 'ACCEPTED',
                        acceptedAt: new Date(),
                    },
                });

                // Make other quotes inactive to avoid conflicting selections
                await tx.quote.updateMany({
                    where: {
                        caseId: quote.caseId,
                        id: { not: id },
                    },
                    data: {
                        status: 'REJECTED',
                        rejectedAt: new Date(),
                    },
                });

                await tx.case.update({
                    where: { id: quote.caseId },
                    data: { status: 'IN_PROGRESS' },
                });

                let paymentRecord = existingPendingDeposit || null;

                if (!paymentRecord && depositAmount > 0) {
                    if (enableInstallments && installmentCount > 1) {
                        // Create multiple installment payments
                        for (let i = 1; i <= installmentCount; i++) {
                            const installment = await tx.payment.create({
                                data: {
                                    caseId: quote.caseId,
                                    amount:
                                        i === installmentCount
                                            ? baseAmount - installmentAmount * (installmentCount - 1) // Last payment gets remainder
                                            : installmentAmount,
                                    currency: quote.currency,
                                    label: `Installment ${i} of ${installmentCount}`,
                                    type: i === 1 ? 'booking_advance' : 'installment',
                                    description: `Payment installment ${i}/${installmentCount} for ${quote.procedureName} at ${quote.hospital?.name || 'hospital'}`,
                                    status: 'PENDING',
                                },
                            });
                            if (i === 1) paymentRecord = installment; // Return first installment for immediate payment
                        }
                    } else {
                        // Create single deposit payment
                        paymentRecord = await tx.payment.create({
                            data: {
                                caseId: quote.caseId,
                                amount: depositAmount,
                                currency: quote.currency,
                                label: 'Booking Advance',
                                type: 'booking_advance',
                                description: `Booking advance for ${quote.procedureName} at ${quote.hospital?.name || 'hospital'}`,
                                status: 'PENDING',
                            },
                        });
                    }
                }

                return { updatedQuote, paymentToCollect: paymentRecord };
            });

        // Log case history
        await logCaseHistory(
            quote.caseId,
            'QUOTE_ACCEPTED',
            `Patient accepted quote for ${quote.procedureName} at ${quote.hospital?.name || 'hospital'}`,
            userId
        );

        // Send email notifications
        const patientEmail = quote.case.patient?.email;
        const staffEmail = quote.case.assignedTo?.email;

        if (patientEmail) {
            await sendEmail({
                to: patientEmail,
                subject: 'Quote Accepted - Next Steps',
                html: `
                    <h2>Quote Accepted Successfully!</h2>
                    <p>Dear ${quote.case.patient?.name || 'Patient'},</p>
                    <p>Your quote for <strong>${quote.procedureName}</strong> at <strong>${quote.hospital?.name || 'hospital'}</strong> has been accepted.</p>
                    <p>Next steps:</p>
                    <ul>
                        <li>Complete your booking advance payment</li>
                        <li>Review travel coordination details</li>
                        <li>Prepare required documents</li>
                    </ul>
                    <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/cases/${quote.caseId}">View Case</a></p>
                `,
            }).catch((err) => console.error('Error sending acceptance email:', err));
        }

        // Notify assigned staff
        if (staffEmail) {
            await sendEmail({
                to: staffEmail,
                subject: `Quote Accepted - Case ${quote.caseId.slice(0, 8)}`,
                html: `
                    <h2>Quote Accepted</h2>
                    <p>Patient has accepted a quote for case ${quote.caseId.slice(0, 8)}.</p>
                    <p><strong>Procedure:</strong> ${quote.procedureName}</p>
                    <p><strong>Hospital:</strong> ${quote.hospital?.name || 'N/A'}</p>
                    <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/cases/${quote.caseId}">View Case</a></p>
                `,
            }).catch((err) => console.error('Error sending staff notification:', err));
        }

        // Create in-app notifications
        if (quote.case.patientId) {
            await createNotification({
                userId: quote.case.patientId,
                type: 'QUOTE',
                title: 'Quote Accepted',
                message: `Your quote for ${quote.procedureName} has been accepted. Please proceed with payment.`,
                link: `/patient/cases/${quote.caseId}`,
                priority: 'HIGH',
                category: 'QUOTE_UPDATE',
                metadata: {
                    quoteId: id,
                    caseId: quote.caseId,
                    action: 'accepted',
                },
            }).catch((err) => console.error('Error creating notification:', err));
        }

        // Automatically hand off to travel/logistics coordination
        let travelHandoffResult = null;
        if (quote.hospitalId) {
            try {
                travelHandoffResult = await handoffToTravelCoordination({
                    caseId: quote.caseId,
                    hospitalId: quote.hospitalId,
                    destinationCity: quote.case.destinationCity || null,
                    destinationCountry: quote.case.destinationCountry || null,
                    patientId: quote.case.patientId,
                    quoteId: id,
                });

                if (travelHandoffResult.success && patientEmail) {
                    await sendEmail({
                        to: patientEmail,
                        subject: 'Travel & Logistics Coordination Started',
                        html: `
                            <h2>Travel Coordination Started</h2>
                            <p>We've automatically initiated travel and logistics coordination for your case.</p>
                            <p>Our team will help you with:</p>
                            <ul>
                                <li>Visa application</li>
                                <li>Flight booking</li>
                                <li>Hotel accommodation</li>
                                <li>Airport pickup</li>
                            </ul>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/travel">View Travel Details</a></p>
                        `,
                    }).catch((err) => console.error('Error sending travel coordination email:', err));
                }
            } catch (travelError) {
                console.error('Error in travel coordination handoff:', travelError);
                // Don't fail the request if travel handoff fails
            }
        }

        res.json({
            quote: updatedQuote,
            payment: paymentToCollect,
            message: 'Quote accepted successfully',
            travelCoordination: travelHandoffResult?.success ? 'initiated' : null,
        });
    } catch (error: any) {
        console.error('Error accepting quote:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
