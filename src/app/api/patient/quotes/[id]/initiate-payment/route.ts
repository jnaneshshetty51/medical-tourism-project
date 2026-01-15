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
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { id: quoteId } = await params;
        const body = await request.json();
        const { amount, type, label, description } = body;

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
            return NextResponse.json(
                { error: 'Quote not found' },
                { status: 404 }
            );
        }

        if (quote.case.patientId !== session.user.id) {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            );
        }

        if (quote.status !== 'ACCEPTED') {
            return NextResponse.json(
                { error: 'Quote must be accepted before initiating payment' },
                { status: 400 }
            );
        }

        // Calculate payment amount (default to quote average, or use provided amount)
        const paymentAmount = amount
            ? parseFloat(amount)
            : (quote.costMin + quote.costMax) / 2;

        if (paymentAmount > quote.costMax) {
            return NextResponse.json(
                { error: 'Payment amount cannot exceed quote maximum' },
                { status: 400 }
            );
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

        return NextResponse.json({
            success: true,
            payment,
            message: 'Payment request created. You can now proceed to pay.',
        });
    } catch (error: any) {
        console.error('Error initiating payment from quote:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}

