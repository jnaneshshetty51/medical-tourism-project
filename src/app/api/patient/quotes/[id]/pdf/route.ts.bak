import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import jsPDF from 'jspdf';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        // Get the quote and verify it belongs to the patient's case
        const quote = await prisma.quote.findUnique({
            where: { id },
            include: {
                case: {
                    include: {
                        patient: {
                            include: {
                                user: true,
                            },
                        },
                    },
                },
                hospital: true,
            },
        });

        if (!quote) {
            return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
        }

        // Verify the case belongs to the logged-in patient
        if (quote.case.patientId !== session.user.id) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        // Generate PDF
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 20;
        let yPos = margin;

        // Header
        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.text('Medical Treatment Quote', margin, yPos);
        yPos += 15;

        // Quote ID and Date
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Quote ID: ${id.slice(0, 8)}`, margin, yPos);
        doc.text(`Date: ${new Date(quote.createdAt).toLocaleDateString()}`, pageWidth - margin - 50, yPos);
        yPos += 10;

        // Patient Information
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Patient Information', margin, yPos);
        yPos += 8;
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Name: ${quote.case.patient.user.name || 'N/A'}`, margin, yPos);
        yPos += 6;
        doc.text(`Email: ${quote.case.patient.user.email || 'N/A'}`, margin, yPos);
        yPos += 6;
        doc.text(`Treatment: ${quote.case.treatmentType || 'N/A'}`, margin, yPos);
        yPos += 6;
        doc.text(`Destination: ${quote.case.destinationCity || 'N/A'}`, margin, yPos);
        yPos += 15;

        // Hospital Information
        if (quote.hospital) {
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('Hospital', margin, yPos);
            yPos += 8;
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text(`Name: ${quote.hospital.name}`, margin, yPos);
            yPos += 6;
            if (quote.hospital.city) {
                doc.text(`City: ${quote.hospital.city}`, margin, yPos);
                yPos += 6;
            }
            yPos += 5;
        }

        // Procedure Details
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Procedure Details', margin, yPos);
        yPos += 8;
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Procedure: ${quote.procedureName}`, margin, yPos);
        yPos += 6;

        // Cost
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        const costText = quote.costMin === quote.costMax
            ? `${quote.currency} ${quote.costMin.toLocaleString()}`
            : `${quote.currency} ${quote.costMin.toLocaleString()} - ${quote.costMax.toLocaleString()}`;
        doc.text(`Estimated Cost: ${costText}`, margin, yPos);
        yPos += 10;

        // Stay Information
        if (quote.hospitalStayDays || quote.totalStayDays) {
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            if (quote.hospitalStayDays) {
                doc.text(`Hospital Stay: ${quote.hospitalStayDays} days`, margin, yPos);
                yPos += 6;
            }
            if (quote.totalStayDays) {
                doc.text(`Total Stay: ${quote.totalStayDays} days`, margin, yPos);
                yPos += 6;
            }
            if (quote.roomType) {
                doc.text(`Room Type: ${quote.roomType}`, margin, yPos);
                yPos += 6;
            }
            yPos += 5;
        }

        // Inclusions
        if (quote.inclusions) {
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('Inclusions', margin, yPos);
            yPos += 8;
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            const inclusions = typeof quote.inclusions === 'string' 
                ? (quote.inclusions.startsWith('[') ? JSON.parse(quote.inclusions) : [quote.inclusions])
                : [];
            inclusions.forEach((inc: string) => {
                doc.text(`• ${inc}`, margin + 5, yPos);
                yPos += 6;
            });
            yPos += 5;
        }

        // Exclusions
        if (quote.exclusions) {
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('Exclusions', margin, yPos);
            yPos += 8;
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            const exclusions = typeof quote.exclusions === 'string'
                ? (quote.exclusions.startsWith('[') ? JSON.parse(quote.exclusions) : [quote.exclusions])
                : [];
            exclusions.forEach((exc: string) => {
                doc.text(`• ${exc}`, margin + 5, yPos);
                yPos += 6;
            });
            yPos += 5;
        }

        // Notes
        if (quote.notes) {
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('Additional Notes', margin, yPos);
            yPos += 8;
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            const notesLines = doc.splitTextToSize(quote.notes, pageWidth - 2 * margin);
            notesLines.forEach((line: string) => {
                if (yPos > doc.internal.pageSize.getHeight() - 20) {
                    doc.addPage();
                    yPos = margin;
                }
                doc.text(line, margin, yPos);
                yPos += 6;
            });
        }

        // Footer
        const pageCount = doc.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setFont('helvetica', 'italic');
            doc.text(
                `Page ${i} of ${pageCount} - Generated on ${new Date().toLocaleDateString()}`,
                pageWidth / 2,
                doc.internal.pageSize.getHeight() - 10,
                { align: 'center' }
            );
        }

        // Generate PDF buffer
        const pdfBuffer = Buffer.from(doc.output('arraybuffer'));

        // Return PDF
        return new NextResponse(pdfBuffer, {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="quote-${id.slice(0, 8)}.pdf"`,
            },
        });
    } catch (error) {
        console.error('Error generating quote PDF:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

