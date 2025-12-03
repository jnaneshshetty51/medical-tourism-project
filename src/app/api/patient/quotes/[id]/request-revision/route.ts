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
        const { reason } = await request.json();

        if (!reason || !reason.trim()) {
            return NextResponse.json(
                { error: 'Revision reason is required' },
                { status: 400 }
            );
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
                            include: {
                                user: {
                                    select: { name: true, email: true },
                                },
                            },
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
            return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
        }

        // Verify the case belongs to the logged-in patient
        if (quote.case.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Check if quote can be revised (not already accepted/rejected or already has pending revision)
        if (quote.status === 'ACCEPTED') {
            return NextResponse.json(
                { error: 'Cannot request revision for an accepted quote' },
                { status: 400 }
            );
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
        await prisma.caseHistory.create({
            data: {
                caseId: quote.caseId,
                action: 'QUOTE_REVISION_REQUESTED',
                details: `Revision requested for quote #${id.slice(0, 8)}: ${reason}`,
                performedBy: session.user.id,
            },
        });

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

            sendEmail(
                quote.case.assignedTo.email,
                `Quote Revision Requested - ${quote.procedureName}`,
                emailHtml
            ).catch((err) => console.error('Failed to send revision request email:', err));
        }

        return NextResponse.json({
            success: true,
            quote: updatedQuote,
            message: 'Revision request submitted successfully. Our team will review and update the quote.',
        });
    } catch (error) {
        console.error('Error requesting quote revision:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
