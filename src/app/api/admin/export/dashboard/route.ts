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

        const { dashboardData, format = 'pdf' } = await request.json();

        if (format === 'pdf') {
            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            let yPosition = 20;

            // Header
            doc.setFontSize(20);
            doc.text('Admin Dashboard Report', pageWidth / 2, yPosition, { align: 'center' });
            yPosition += 10;

            doc.setFontSize(12);
            doc.text(
                `Generated: ${new Date().toLocaleString()}`,
                pageWidth / 2,
                yPosition,
                { align: 'center' }
            );
            yPosition += 15;

            // KPIs Section
            if (dashboardData?.kpi) {
                doc.setFontSize(16);
                doc.text('Key Performance Indicators', 14, yPosition);
                yPosition += 10;

                doc.setFontSize(10);
                const kpiData = [
                    ['Metric', 'Value'],
                    ['New Cases', dashboardData.kpi.newCases?.toString() || '0'],
                    ['Active Cases', dashboardData.kpi.activeCases?.toString() || '0'],
                    ['Total Patients', dashboardData.kpi.totalPatients?.toString() || '0'],
                    ['Revenue', `$${dashboardData.kpi.revenue7Days?.toLocaleString() || '0'}`],
                    ['Conversion Rate', dashboardData.kpi.conversionRate || '0%'],
                    ['Avg Case Value', dashboardData.kpi.averageCaseValue || '$0'],
                ];

                (doc as any).autoTable({
                    startY: yPosition,
                    head: [kpiData[0]],
                    body: kpiData.slice(1),
                    theme: 'striped',
                    headStyles: { fillColor: [37, 99, 235] },
                });

                yPosition = (doc as any).lastAutoTable.finalY + 15;
            }

            // Add new page if needed
            if (yPosition > pageHeight - 40) {
                doc.addPage();
                yPosition = 20;
            }

            // Performance Metrics
            if (dashboardData?.kpi) {
                doc.setFontSize(16);
                doc.text('Performance Metrics', 14, yPosition);
                yPosition += 10;

                doc.setFontSize(10);
                const perfData = [
                    ['Metric', 'Value'],
                    ['Avg Response Time', `${dashboardData.kpi.avgResponseTimeMinutes || 0} min`],
                    ['Avg Resolution Time', `${dashboardData.kpi.avgCaseResolutionDays || 0} days`],
                    ['Customer Acquisition Cost', dashboardData.kpi.customerAcquisitionCost || '$0.00'],
                    ['Lifetime Value', dashboardData.kpi.lifetimeValue || '$0.00'],
                    ['Patient Satisfaction', `${dashboardData.kpi.patientSatisfactionScore || '0.0'}/5.0`],
                    ['Net Promoter Score', dashboardData.kpi.netPromoterScore || '0'],
                ];

                (doc as any).autoTable({
                    startY: yPosition,
                    head: [perfData[0]],
                    body: perfData.slice(1),
                    theme: 'striped',
                    headStyles: { fillColor: [37, 99, 235] },
                });
            }

            const pdfBlob = doc.output('blob');
            const buffer = Buffer.from(await pdfBlob.arrayBuffer());

            return new NextResponse(buffer, {
                headers: {
                    'Content-Type': 'application/pdf',
                    'Content-Disposition': `attachment; filename="dashboard-report-${new Date().toISOString().split('T')[0]}.pdf"`,
                },
            });
        } else {
            return NextResponse.json({ error: 'Unsupported format' }, { status: 400 });
        }
    } catch (error) {
        console.error('Error exporting dashboard:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

