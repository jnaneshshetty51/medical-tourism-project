import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

/**
 * GET - Fetch a specific quote for patient
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: quoteId } = await params;

        // Get the quote and verify it belongs to the patient's case
        const quote = await prisma.quote.findUnique({
            where: { id: quoteId },
            include: {
                case: {
                    select: {
                        patientId: true,
                        treatmentType: true,
                    },
                },
                hospital: {
                    select: {
                        id: true,
                        name: true,
                        city: true,
                        country: true,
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

        // Parse JSON fields
        const parsedQuote = {
            ...quote,
            inclusions: quote.inclusions ? (typeof quote.inclusions === 'string' && quote.inclusions.startsWith('[') 
                ? JSON.parse(quote.inclusions) 
                : quote.inclusions) : null,
            exclusions: quote.exclusions ? (typeof quote.exclusions === 'string' && quote.exclusions.startsWith('[') 
                ? JSON.parse(quote.exclusions) 
                : quote.exclusions) : null,
            costBreakdown: quote.costBreakdown ? (typeof quote.costBreakdown === 'string' 
                ? JSON.parse(quote.costBreakdown) 
                : quote.costBreakdown) : null,
        };

        return NextResponse.json({ quote: parsedQuote });
    } catch (error) {
        console.error('Error fetching quote:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
