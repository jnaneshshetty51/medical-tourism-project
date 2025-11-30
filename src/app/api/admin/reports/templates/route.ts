import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';
import jsPDF from 'jspdf';
// @ts-ignore - jspdf-autotable doesn't have types
import 'jspdf-autotable';

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { templateType, timeRange, format = 'pdf' } = await request.json();

        if (!templateType) {
            return NextResponse.json({ error: 'templateType is required' }, { status: 400 });
        }

        const now = new Date();
        let startDate: Date;
        let endDate: Date = now;

        // Calculate date range
        switch (timeRange) {
            case '7d':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case '30d':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                break;
            case '90d':
                startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                break;
            case 'mtd':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'ytd':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
            default:
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        }

        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);

        if (format === 'pdf') {
            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.getWidth();
            let yPosition = 20;

            // Generate report based on template type
            switch (templateType) {
                case 'financial_summary':
                    await generateFinancialSummary(doc, startDate, endDate);
                    break;
                case 'patient_activity':
                    await generatePatientActivity(doc, startDate, endDate);
                    break;
                case 'operational_report':
                    await generateOperationalReport(doc, startDate, endDate);
                    break;
                case 'performance_metrics':
                    await generatePerformanceMetrics(doc, startDate, endDate);
                    break;
                default:
                    return NextResponse.json({ error: 'Invalid template type' }, { status: 400 });
            }

            const pdfBlob = doc.output('blob');
            const buffer = Buffer.from(await pdfBlob.arrayBuffer());

            return new NextResponse(buffer, {
                headers: {
                    'Content-Type': 'application/pdf',
                    'Content-Disposition': `attachment; filename="${templateType}-${new Date().toISOString().split('T')[0]}.pdf"`,
                },
            });
        } else {
            return NextResponse.json({ error: 'Unsupported format' }, { status: 400 });
        }
    } catch (error) {
        console.error('Error generating report:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

async function generateFinancialSummary(doc: jsPDF, startDate: Date, endDate: Date) {
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = 20;

    // Header
    doc.setFontSize(20);
    doc.text('Financial Summary Report', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 10;

    doc.setFontSize(12);
    doc.text(
        `Period: ${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`,
        pageWidth / 2,
        yPosition,
        { align: 'center' }
    );
    yPosition += 15;

    // Fetch financial data
    const [payments, refunds] = await Promise.all([
        prisma.payment.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
            },
            include: {
                case: {
                    include: {
                        patient: {
                            include: {
                                user: { select: { name: true } },
                            },
                        },
                    },
                },
            },
        }),
        prisma.refund.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
                status: 'PROCESSED',
            },
        }),
    ]);

    const totalRevenue = payments
        .filter((p) => p.status === 'SUCCESS')
        .reduce((sum, p) => sum + p.amount, 0);
    const totalRefunds = refunds.reduce((sum, r) => sum + r.amount, 0);
    const netRevenue = totalRevenue - totalRefunds;

    // Summary table
    const summaryData = [
        ['Metric', 'Amount'],
        ['Total Revenue', `$${totalRevenue.toLocaleString()}`],
        ['Total Refunds', `$${totalRefunds.toLocaleString()}`],
        ['Net Revenue', `$${netRevenue.toLocaleString()}`],
        ['Successful Payments', payments.filter((p) => p.status === 'SUCCESS').length.toString()],
        ['Failed Payments', payments.filter((p) => p.status === 'FAILED').length.toString()],
        ['Pending Payments', payments.filter((p) => p.status === 'PENDING').length.toString()],
    ];

    (doc as any).autoTable({
        startY: yPosition,
        head: [summaryData[0]],
        body: summaryData.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [37, 99, 235] },
    });
}

async function generatePatientActivity(doc: jsPDF, startDate: Date, endDate: Date) {
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = 20;

    doc.setFontSize(20);
    doc.text('Patient Activity Report', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 10;

    doc.setFontSize(12);
    doc.text(
        `Period: ${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`,
        pageWidth / 2,
        yPosition,
        { align: 'center' }
    );
    yPosition += 15;

    const [newPatients, newCases, appointments] = await Promise.all([
        prisma.patient.count({
            where: { createdAt: { gte: startDate, lte: endDate } },
        }),
        prisma.case.count({
            where: { createdAt: { gte: startDate, lte: endDate } },
        }),
        prisma.appointment.count({
            where: { createdAt: { gte: startDate, lte: endDate } },
        }),
    ]);

    const activityData = [
        ['Metric', 'Count'],
        ['New Patients', newPatients.toString()],
        ['New Cases', newCases.toString()],
        ['Appointments', appointments.toString()],
    ];

    (doc as any).autoTable({
        startY: yPosition,
        head: [activityData[0]],
        body: activityData.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [37, 99, 235] },
    });
}

async function generateOperationalReport(doc: jsPDF, startDate: Date, endDate: Date) {
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = 20;

    doc.setFontSize(20);
    doc.text('Operational Report', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 10;

    doc.setFontSize(12);
    doc.text(
        `Period: ${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`,
        pageWidth / 2,
        yPosition,
        { align: 'center' }
    );
    yPosition += 15;

    const [cases, quotes, travelRequests, documentRequests] = await Promise.all([
        prisma.case.groupBy({
            by: ['status'],
            where: { createdAt: { gte: startDate, lte: endDate } },
            _count: { status: true },
        }),
        prisma.quote.count({
            where: { createdAt: { gte: startDate, lte: endDate } },
        }),
        prisma.travelRequest.count({
            where: { createdAt: { gte: startDate, lte: endDate } },
        }),
        prisma.documentRequest.count({
            where: { createdAt: { gte: startDate, lte: endDate } },
        }),
    ]);

    const operationalData = [
        ['Metric', 'Value'],
        ['Total Quotes', quotes.toString()],
        ['Travel Requests', travelRequests.toString()],
        ['Document Requests', documentRequests.toString()],
        ...cases.map((c) => [`Cases - ${c.status}`, c._count.status.toString()]),
    ];

    (doc as any).autoTable({
        startY: yPosition,
        head: [operationalData[0]],
        body: operationalData.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [37, 99, 235] },
    });
}

async function generatePerformanceMetrics(doc: jsPDF, startDate: Date, endDate: Date) {
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = 20;

    doc.setFontSize(20);
    doc.text('Performance Metrics Report', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 10;

    doc.setFontSize(12);
    doc.text(
        `Period: ${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`,
        pageWidth / 2,
        yPosition,
        { align: 'center' }
    );
    yPosition += 15;

    // Calculate performance metrics
    const [quotes, acceptedQuotes, reviews] = await Promise.all([
        prisma.quote.count({
            where: { createdAt: { gte: startDate, lte: endDate } },
        }),
        prisma.quote.count({
            where: {
                createdAt: { gte: startDate, lte: endDate },
                status: 'ACCEPTED',
            },
        }),
        prisma.caseReview.findMany({
            where: { createdAt: { gte: startDate, lte: endDate } },
        }),
    ]);

    const conversionRate = quotes > 0 ? ((acceptedQuotes / quotes) * 100).toFixed(2) : '0.00';
    const avgSatisfaction =
        reviews.length > 0
            ? (
                  reviews.reduce((sum, r) => sum + r.ratingHospital + r.ratingService, 0) /
                  (reviews.length * 2)
              ).toFixed(1)
            : '0.0';

    const performanceData = [
        ['Metric', 'Value'],
        ['Conversion Rate', `${conversionRate}%`],
        ['Average Satisfaction', `${avgSatisfaction}/5.0`],
        ['Total Reviews', reviews.length.toString()],
    ];

    (doc as any).autoTable({
        startY: yPosition,
        head: [performanceData[0]],
        body: performanceData.slice(1),
        theme: 'striped',
        headStyles: { fillColor: [37, 99, 235] },
    });
}

