import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { generateQuoteHTML, generatePDFBuffer } from '@/lib/pdf-generator';

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        const quote = await prisma.quote.findUnique({
            where: { id },
            include: {
                case: { select: { patientId: true, treatmentType: true } },
                hospital: { select: { name: true } },
            },
        });

        if (!quote) {
            return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
        }

        if (quote.case.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const inclusions = quote.inclusions
            ? (typeof quote.inclusions === 'string' ? JSON.parse(quote.inclusions) : quote.inclusions) as string[]
            : [];
        const exclusions = quote.exclusions
            ? (typeof quote.exclusions === 'string' ? JSON.parse(quote.exclusions) : quote.exclusions) as string[]
            : [];

        const patient = await prisma.user.findUnique({
            where: { id: session.user.id },
            select: { name: true },
        });

        const html = generateQuoteHTML({
            patientName: patient?.name || 'Patient',
            hospitalName: quote.hospital?.name || 'Hospital',
            treatmentType: quote.case.treatmentType || 'Treatment',
            totalAmount: quote.costMax || quote.costMin || 0,
            currency: quote.currency,
            validUntil: quote.validUntil ? new Date(quote.validUntil).toLocaleDateString() : 'N/A',
            inclusions: Array.isArray(inclusions) ? inclusions : [],
            exclusions: Array.isArray(exclusions) ? exclusions : [],
            notes: quote.notes || undefined,
            quoteRef: `Q-${id.slice(0, 8).toUpperCase()}`,
        });

        const pdfBuffer = await generatePDFBuffer(html);
        const filename = `quote-${id.slice(0, 8).toUpperCase()}.pdf`;

        return new NextResponse(pdfBuffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="${filename}"`,
                'Content-Length': pdfBuffer.length.toString(),
            },
        });
    } catch (error) {
        console.error('Error generating quote PDF:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
