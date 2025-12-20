import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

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
            return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
        }

        // Verify the case belongs to the logged-in patient
        if (quote.case.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Validate quote can be accepted
        if (quote.status === 'ACCEPTED') {
            return NextResponse.json(
                { error: 'Quote has already been accepted' },
                { status: 400 }
            );
        }

        if (quote.status === 'REJECTED') {
            return NextResponse.json(
                { error: 'Cannot accept a rejected quote. Please request a new quote.' },
                { status: 400 }
            );
        }

        // Check if quote is expired
        if (quote.validUntil && new Date(quote.validUntil) < new Date()) {
            return NextResponse.json(
                { error: 'This quote has expired. Please request a new quote.' },
                { status: 400 }
            );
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

            // Check if installments should be enabled (for large amounts > 10000)
            const enableInstallments = baseAmount > 10000;
            const installmentCount = enableInstallments ? 3 : 1;
            const installmentAmount = enableInstallments
                ? Number((baseAmount / installmentCount).toFixed(2))
                : depositAmount;

            if (!paymentRecord && depositAmount > 0) {
                if (enableInstallments && installmentCount > 1) {
                    // Create multiple installment payments
                    for (let i = 1; i <= installmentCount; i++) {
                        const installment = await tx.payment.create({
                            data: {
                                caseId: quote.caseId,
                                amount: i === installmentCount
                                    ? baseAmount - (installmentAmount * (installmentCount - 1)) // Last payment gets remainder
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
                    // Create single payment for booking advance
                    paymentRecord = await tx.payment.create({
                        data: {
                            caseId: quote.caseId,
                            amount: depositAmount,
                            currency: quote.currency,
                            status: 'PENDING',
                            type: 'booking_advance',
                            label: 'Booking Advance Payment',
                            description: `Initial booking payment for ${quote.procedureName}`,
                        },
                    });
                }
            }

            await tx.caseHistory.create({
                data: {
                    caseId: quote.caseId,
                    action: 'QUOTE_ACCEPTED',
                    details: `Quote #${id.slice(0, 8)} accepted`,
                    performedBy: session.user.id,
                },
            });

            if (paymentRecord) {
                await tx.caseHistory.create({
                    data: {
                        caseId: quote.caseId,
                        action: 'PAYMENT_REQUESTED',
                        details: `Booking advance of ${quote.currency} ${paymentRecord.amount.toFixed(2)} requested`,
                        performedBy: 'SYSTEM',
                    },
                });
            }

            // Trigger Automated Workflow Tasks (Visa, Travel, Logistics)
            const dueDate = (days: number) => {
                const date = new Date();
                date.setDate(date.getDate() + days);
                return date;
            };

            const workflowTasks = [
                {
                    title: 'Visa Assistance & Documentation',
                    notes: `Initiate visa support for patient travel to ${quote.case.destinationCity || 'destination'}. Request medical invitation from ${quote.hospital?.name || 'hospital'}.`,
                    dueDate: dueDate(7),
                },
                {
                    title: 'Flight Coordination',
                    notes: `Coordinate flight options and travel dates for patient.`,
                    dueDate: dueDate(10),
                },
                {
                    title: 'Accommodation & Hotel Booking',
                    notes: `Arrange proximity stay near ${quote.hospital?.name || 'hospital'}.`,
                    dueDate: dueDate(12),
                }
            ];

            for (const task of workflowTasks) {
                await tx.caseTask.create({
                    data: {
                        caseId: quote.caseId,
                        title: task.title,
                        notes: task.notes,
                        dueDate: task.dueDate,
                        assignedToId: quote.case.assignedTo?.id || null, // Auto-assign to the staff managing the case
                        status: 'PENDING'
                    }
                });
            }

            return { updatedQuote, paymentToCollect: paymentRecord };
        });

        // Notify patient via email
        const patientEmail = quote.case.patient?.email;
        if (patientEmail) {
            const paymentCta = paymentToCollect
                ? `<a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/payments?paymentId=${paymentToCollect.id}" style="display:inline-block;padding:12px 20px;background:#0284C7;color:#fff;border-radius:6px;text-decoration:none;margin-top:16px;">Complete Booking Payment</a>`
                : '';
            const amountText = paymentToCollect
                ? `${quote.currency} ${paymentToCollect.amount.toFixed(2)}`
                : depositAmount > 0
                    ? `${quote.currency} ${depositAmount.toFixed(2)}`
                    : null;
            const paymentMessage = amountText
                ? `To secure your booking, please complete the booking advance of <strong>${amountText}</strong>.`
                : 'Our care coordination team will reach out to finalise the booking details with you.';

            const emailBody = `
                <p>Hi ${quote.case.patient?.name || 'there'},</p>
                <p>Great news! You just accepted the quote for <strong>${quote.procedureName}</strong>${quote.hospital?.name ? ` at ${quote.hospital?.name}` : ''
                }.</p>
                <p>${paymentMessage}</p>
                ${paymentCta}
                <p>If you have any questions, reply to this email or message your care coordinator via the patient portal.</p>
                <p>— AstraVeda Global Care Care Team</p>
            `;

            sendEmail(
                patientEmail,
                `Quote confirmed - ${quote.procedureName}`,
                emailBody
            ).catch((err) => console.error('Failed to send quote acceptance email:', err));
        }

        // Notify assigned staff if any
        if (quote.case.assignedTo?.email) {
            sendEmail(
                quote.case.assignedTo.email,
                `Patient accepted quote for ${quote.procedureName}`,
                `
                    <p>${quote.case.patient?.name || 'Patient'} accepted the quote for <strong>${quote.procedureName}</strong>.</p>
                    <p>Case ID: ${quote.caseId}</p>
                    <p>${paymentToCollect ? 'Booking advance has been generated and is pending payment.' : 'No payment was generated automatically.'}</p>
                `
            ).catch((err) => console.error('Failed to notify staff about quote acceptance:', err));
        }

        return NextResponse.json({
            quote: updatedQuote,
            nextPaymentId: paymentToCollect?.id || null,
            message: paymentToCollect
                ? 'Quote accepted! We created your booking payment—redirecting you to complete it now.'
                : 'Quote accepted! Our care team will share the next steps shortly.',
        });
    } catch (error) {
        console.error('Error accepting quote:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

