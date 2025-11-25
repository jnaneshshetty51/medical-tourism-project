import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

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

        if (!reason) {
            return NextResponse.json(
                { error: 'Revision reason is required' },
                { status: 400 }
            );
        }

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

        // Update quote to request revision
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

        return NextResponse.json({ quote: updatedQuote });
    } catch (error) {
        console.error('Error requesting quote revision:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

