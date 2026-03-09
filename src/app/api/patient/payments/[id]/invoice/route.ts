import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { generateReceiptHTML, generatePDFBuffer } from '@/lib/pdf-generator';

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

        const payment = await prisma.payment.findUnique({
            where: { id },
            include: {
                case: {
                    include: {
                        hospital: { select: { name: true } },
                        patient: { select: { name: true, id: true } },
                    },
                },
                invoice: true,
            },
        });

        if (!payment) {
            return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
        }

        if (payment.case.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        if (payment.status !== 'SUCCESS') {
            return NextResponse.json({ error: 'Invoice not available for unpaid payments' }, { status: 400 });
        }

        const invoiceNumber = payment.invoice?.invoiceNumber || `INV-${id.slice(0, 8).toUpperCase()}`;

        const html = generateReceiptHTML({
            patientName: payment.case.patient.name || 'Patient',
            invoiceNumber,
            paymentDate: new Date(payment.updatedAt).toLocaleDateString(),
            amount: payment.amount,
            currency: payment.currency,
            transactionId: payment.gatewayId || id.slice(0, 12).toUpperCase(),
            description: payment.label || payment.description || 'Medical Treatment',
            hospitalName: payment.case.hospital?.name,
        });

        const pdfBuffer = await generatePDFBuffer(html);

        return new NextResponse(pdfBuffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="${invoiceNumber}.pdf"`,
                'Content-Length': pdfBuffer.length.toString(),
            },
        });
    } catch (error) {
        console.error('Error generating invoice:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
