import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { createNotification } from '@/lib/notificationService';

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
        const { reason } = await request.json().catch(() => ({}));

        // Get the quote and verify it belongs to the patient's case
        const quote = await prisma.quote.findUnique({
            where: { id },
            include: {
                case: true,
            },
        });

        if (!quote) {
            return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
        }

        // Verify the case belongs to the logged-in patient
        if (quote.case.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Update quote status
        const updatedQuote = await prisma.quote.update({
            where: { id },
            data: {
                status: 'REJECTED',
                rejectedAt: new Date(),
                notes: reason ? `${quote.notes || ''}\n\nRejection reason: ${reason}`.trim() : quote.notes,
            },
        });

        // Create history entry
        await prisma.caseHistory.create({
            data: {
                caseId: quote.caseId,
                action: 'QUOTE_REJECTED',
                details: `Quote #${id.slice(0, 8)} rejected${reason ? `: ${reason}` : ''}`,
                performedBy: session.user.id,
            },
        });

        // Create notification for patient
        try {
            await createNotification({
                userId: quote.case.patientId,
                type: 'QUOTE',
                title: 'Quote Rejected',
                message: `You've rejected a quote. ${reason ? `Reason: ${reason}` : 'You can review other available quotes or request new ones.'}`,
                link: `/patient/cases/${quote.caseId}`,
                priority: 'NORMAL',
                category: 'QUOTE_UPDATE',
                metadata: {
                    quoteId: id,
                    caseId: quote.caseId,
                    action: 'rejected',
                    reason: reason || null,
                },
            });
        } catch (notifError) {
            console.error('Error creating quote rejection notification:', notifError);
        }

        return NextResponse.json({ quote: updatedQuote });
    } catch (error) {
        console.error('Error rejecting quote:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

