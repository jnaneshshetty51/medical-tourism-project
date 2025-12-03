import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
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
                                    select: {
                                        name: true,
                                        email: true,
                                        phone: true,
                                        address: true,
                                        country: true,
                                        city: true,
                                    },
                                },
                            },
                        },
                        quotes: {
                            where: { status: 'ACCEPTED' },
                            take: 1,
                            include: {
                                hospital: {
                                    select: {
                                        name: true,
                                        city: true,
                                    },
                                },
                            },
                        },
                    },
                },
                invoice: true,
            },
        });

        if (!payment) {
            return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
        }

        // Verify ownership
        if (payment.case.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Only generate for successful payments
        if (payment.status !== 'SUCCESS') {
            return NextResponse.json(
                { error: 'Invoice can only be generated for successful payments' },
                { status: 400 }
            );
        }

        // Generate PDF invoice
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.width;
        const pageHeight = doc.internal.pageSize.height;

        // Colors
        const primaryColor = [2, 132, 199]; // #0284C7
        const grayColor = [107, 114, 128]; // #6b7280

        // Header
        doc.setFillColor(...primaryColor);
        doc.rect(0, 0, pageWidth, 40, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('AstraVeda Global Care', 20, 20);
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('Medical Tourism Services', 20, 28);

        // Invoice Details
        let yPos = 55;
        doc.setTextColor(...grayColor);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('INVOICE', pageWidth - 20, yPos, { align: 'right' });
        
        yPos += 5;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const invoiceNumber = payment.invoice?.invoiceNumber || `INV-${payment.id.slice(0, 8).toUpperCase()}`;
        doc.text(`Invoice #: ${invoiceNumber}`, pageWidth - 20, yPos, { align: 'right' });
        
        yPos += 5;
        const invoiceDate = payment.invoice?.createdAt 
            ? new Date(payment.invoice.createdAt).toLocaleDateString()
            : new Date(payment.createdAt).toLocaleDateString();
        doc.text(`Date: ${invoiceDate}`, pageWidth - 20, yPos, { align: 'right' });

        // Billing Information
        yPos = 75;
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('Bill To:', 20, yPos);
        
        yPos += 6;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const patient = payment.case.patient.user;
        doc.text(patient.name || 'Patient', 20, yPos);
        yPos += 5;
        if (patient.address) {
            doc.text(patient.address, 20, yPos);
            yPos += 5;
        }
        if (patient.city || patient.country) {
            doc.text(`${patient.city || ''} ${patient.country || ''}`.trim(), 20, yPos);
            yPos += 5;
        }
        if (patient.email) {
            doc.text(patient.email, 20, yPos);
            yPos += 5;
        }
        if (patient.phone) {
            doc.text(patient.phone, 20, yPos);
        }

        // Payment Details Table
        yPos = 120;
        const tableData = [
            [
                'Description',
                'Amount',
            ],
            [
                payment.label || payment.description || 'Treatment Payment',
                `${payment.currency} ${payment.amount.toFixed(2)}`,
            ],
        ];

        (doc as any).autoTable({
            startY: yPos,
            head: [tableData[0]],
            body: [tableData[1]],
            theme: 'striped',
            headStyles: { 
                fillColor: primaryColor,
                textColor: [255, 255, 255],
                fontStyle: 'bold',
            },
            styles: { fontSize: 9 },
            columnStyles: {
                0: { cellWidth: 140 },
                1: { cellWidth: 50, halign: 'right' },
            },
        });

        const finalY = (doc as any).lastAutoTable.finalY || yPos + 30;

        // Total
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(
            `Total: ${payment.currency} ${payment.amount.toFixed(2)}`,
            pageWidth - 20,
            finalY + 10,
            { align: 'right' }
        );

        // Payment Information
        yPos = finalY + 25;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...grayColor);
        doc.text('Payment Information:', 20, yPos);
        
        yPos += 6;
        doc.setTextColor(0, 0, 0);
        doc.text(`Transaction ID: ${payment.gatewayId || 'N/A'}`, 20, yPos);
        yPos += 5;
        doc.text(`Payment Status: ${payment.status}`, 20, yPos);
        yPos += 5;
        doc.text(`Payment Date: ${new Date(payment.createdAt).toLocaleDateString()}`, 20, yPos);

        // Case Information
        if (payment.case.quotes.length > 0) {
            const quote = payment.case.quotes[0];
            yPos += 10;
            doc.setTextColor(...grayColor);
            doc.setFont('helvetica', 'bold');
            doc.text('Treatment Details:', 20, yPos);
            
            yPos += 6;
            doc.setTextColor(0, 0, 0);
            doc.setFont('helvetica', 'normal');
            doc.text(`Treatment: ${payment.case.treatmentType || 'N/A'}`, 20, yPos);
            yPos += 5;
            if (quote.hospital) {
                doc.text(`Hospital: ${quote.hospital.name}`, 20, yPos);
                yPos += 5;
                if (quote.hospital.city) {
                    doc.text(`Location: ${quote.hospital.city}`, 20, yPos);
                }
            }
        }

        // Footer
        const footerY = pageHeight - 30;
        doc.setDrawColor(...grayColor);
        doc.line(20, footerY, pageWidth - 20, footerY);
        
        doc.setFontSize(8);
        doc.setTextColor(...grayColor);
        doc.text(
            'Thank you for choosing AstraVeda Global Care for your medical tourism needs.',
            pageWidth / 2,
            footerY + 10,
            { align: 'center' }
        );
        doc.text(
            'For inquiries, please contact support@astraveda.io',
            pageWidth / 2,
            footerY + 16,
            { align: 'center' }
        );

        // Generate PDF buffer
        const pdfBuffer = Buffer.from(doc.output('arraybuffer'));

        // Update invoice URL if it doesn't exist
        if (!payment.invoice) {
            const invoiceNumber = `INV-${Date.now()}-${payment.id.slice(0, 8).toUpperCase()}`;
            await prisma.invoice.create({
                data: {
                    paymentId: payment.id,
                    invoiceNumber,
                    url: `/api/patient/payments/${payment.id}/invoice`,
                },
            });
        }

        // Return PDF
        return new NextResponse(pdfBuffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="invoice-${payment.id.slice(0, 8)}.pdf"`,
            },
        });
    } catch (error: any) {
        console.error('Error generating invoice:', error);
        return NextResponse.json(
            { error: 'Failed to generate invoice' },
            { status: 500 }
        );
    }
}
