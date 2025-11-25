import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export async function GET(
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

        const { id: paymentId } = await params;

        // Fetch payment with related data
        const payment = await prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                case: {
                    include: {
                        patient: {
                            include: {
                                user: {
                                    select: { name: true, email: true, phone: true, address: true },
                                },
                            },
                        },
                    },
                },
                invoice: true,
            },
        });

        if (!payment) {
            return NextResponse.json(
                { error: 'Payment not found' },
                { status: 404 }
            );
        }

        // Verify ownership
        if (payment.case.patientId !== session.user.id) {
            return NextResponse.json(
                { error: 'Forbidden' },
                { status: 403 }
            );
        }

        // Generate PDF invoice
        const doc = new jsPDF();
        const invoiceNumber = payment.invoice?.invoiceNumber || `INV-${paymentId.slice(0, 8).toUpperCase()}`;
        const user = payment.case.patient.user;

        // Header
        doc.setFontSize(20);
        doc.setTextColor(2, 132, 199);
        doc.text('AstraVeda', 20, 20);
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text('Medical Tourism Services', 20, 28);
        doc.text('Invoice', 170, 20, { align: 'right' });
        doc.text(`Invoice #: ${invoiceNumber}`, 170, 28, { align: 'right' });
        doc.text(`Date: ${new Date(payment.createdAt).toLocaleDateString()}`, 170, 36, { align: 'right' });

        // Bill To
        doc.setFontSize(12);
        doc.text('Bill To:', 20, 50);
        doc.setFontSize(10);
        doc.text(user.name || 'Patient', 20, 58);
        if (user.email) doc.text(user.email, 20, 64);
        if (user.phone) doc.text(user.phone, 20, 70);
        if (user.address) doc.text(user.address, 20, 76);

        // Payment Details Table
        autoTable(doc, {
            startY: 90,
            head: [['Description', 'Amount']],
            body: [
                [
                    payment.label || payment.description || 'Treatment Payment',
                    `${payment.currency} ${payment.amount.toFixed(2)}`,
                ],
            ],
            theme: 'striped',
            headStyles: { fillColor: [2, 132, 199] },
        });

        // Total
        const finalY = (doc as any).lastAutoTable.finalY || 120;
        doc.setFontSize(12);
        doc.text(`Total: ${payment.currency} ${payment.amount.toFixed(2)}`, 170, finalY + 10, { align: 'right' });

        // Payment Status
        doc.setFontSize(10);
        doc.text(`Payment Status: ${payment.status}`, 20, finalY + 20);
        if (payment.gatewayId) {
            doc.text(`Transaction ID: ${payment.gatewayId}`, 20, finalY + 26);
        }

        // Footer
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text('Thank you for choosing AstraVeda for your medical tourism needs.', 105, 280, { align: 'center' });
        doc.text('For any queries, please contact support@astraveda.io', 105, 286, { align: 'center' });

        // Generate PDF buffer
        const pdfBuffer = Buffer.from(doc.output('arraybuffer'));

        // Return PDF
        return new NextResponse(pdfBuffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="invoice-${invoiceNumber}.pdf"`,
            },
        });
    } catch (error) {
        console.error('Error generating invoice:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

