import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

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
        const { isPreferred, isAlternative, selectionOrder } = await request.json();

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
        await prisma.caseHistory.create({
            data: {
                caseId: quote.caseId,
                action: 'QUOTE_SELECTION_UPDATED',
                details: `Quote #${id.slice(0, 8)} marked as ${selectionType}${selectionOrder ? ` (order: ${selectionOrder})` : ''}`,
                performedBy: session.user.id,
            },
        });

        return NextResponse.json({ quote: updatedQuote });
    } catch (error) {
        console.error('Error updating quote selection:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

