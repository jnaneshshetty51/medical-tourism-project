import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { format, subMonths, startOfDay, endOfDay } from 'date-fns';

/**
 * GET - Export analytics data as Excel (CSV) or JSON
 */
export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: session.user.id },
            include: { hospital: true },
        });

        if (!hospitalUser) {
            return NextResponse.json({ error: 'Hospital membership not found' }, { status: 403 });
        }

        const { searchParams } = new URL(req.url);
        const formatType = searchParams.get('format') || 'csv'; // csv or json
        const startDateParam = searchParams.get('startDate');
        const endDateParam = searchParams.get('endDate');
        const reportType = searchParams.get('reportType') || 'summary'; // summary, detailed, custom

        const startDate = startDateParam ? startOfDay(new Date(startDateParam)) : subMonths(new Date(), 6);
        const endDate = endDateParam ? endOfDay(new Date(endDateParam)) : endOfDay(new Date());

        // Get all assignments for this hospital
        const assignments = await prisma.caseHospitalAssignment.findMany({
            where: {
                hospitalId: hospitalUser.hospitalId,
                createdAt: { gte: startDate, lte: endDate },
            },
            include: {
                case: {
                    include: {
                        quotes: {
                            where: { hospitalId: hospitalUser.hospitalId },
                        },
                        patient: {
                            select: {
                                country: true,
                                user: {
                                    select: {
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        // Quote Analytics
        const quotes = assignments.flatMap((a) => a.case.quotes);
        const acceptedQuotes = quotes.filter((q) => q.status === 'ACCEPTED');
        const totalRevenue = acceptedQuotes.reduce(
            (sum, q) => sum + (q.costMin + q.costMax) / 2,
            0
        );

        const quoteConversionRate = quotes.length > 0
            ? (acceptedQuotes.length / quotes.length) * 100
            : 0;

        if (formatType === 'csv') {
            let csvContent = '';

            if (reportType === 'summary') {
                // Summary Report
                csvContent = [
                    'Hospital Analytics Summary Report',
                    `Generated: ${new Date().toISOString()}`,
                    `Hospital: ${hospitalUser.hospital.name}`,
                    `Date Range: ${format(startDate, 'yyyy-MM-dd')} to ${format(endDate, 'yyyy-MM-dd')}`,
                    '',
                    'Metric,Value',
                    `Total Cases,${assignments.length}`,
                    `Total Quotes,${quotes.length}`,
                    `Accepted Quotes,${acceptedQuotes.length}`,
                    `Pending Quotes,${quotes.filter((q) => q.status === 'PENDING').length}`,
                    `Rejected Quotes,${quotes.filter((q) => q.status === 'REJECTED').length}`,
                    `Conversion Rate,${quoteConversionRate.toFixed(2)}%`,
                    `Total Revenue,$${totalRevenue.toFixed(2)}`,
                    `Average Quote Value,$${acceptedQuotes.length > 0 ? (totalRevenue / acceptedQuotes.length).toFixed(2) : '0.00'}`,
                ].join('\n');
            } else if (reportType === 'detailed') {
                // Detailed Report with all cases
                const rows = [
                    'Case ID,Patient Name,Patient Email,Country,Treatment Type,Status,Quote Status,Quote Value,Assigned Date',
                    ...assignments.map(a => {
                        const quote = a.case.quotes[0];
                        const quoteValue = quote ? `$${((quote.costMin + quote.costMax) / 2).toFixed(2)}` : 'N/A';
                        const quoteStatus = quote?.status || 'N/A';
                        return [
                            a.caseId.slice(0, 8),
                            `"${a.case.patient?.user?.name || 'N/A'}"`,
                            `"${a.case.patient?.user?.email || 'N/A'}"`,
                            `"${a.case.patient?.country || 'Unknown'}"`,
                            `"${a.case.treatmentType || 'N/A'}"`,
                            a.status,
                            quoteStatus,
                            quoteValue,
                            format(a.createdAt, 'yyyy-MM-dd'),
                        ].join(',');
                    }),
                ];
                csvContent = [
                    'Hospital Analytics Detailed Report',
                    `Generated: ${new Date().toISOString()}`,
                    `Hospital: ${hospitalUser.hospital.name}`,
                    `Date Range: ${format(startDate, 'yyyy-MM-dd')} to ${format(endDate, 'yyyy-MM-dd')}`,
                    '',
                    ...rows,
                ].join('\n');
            } else {
                // Custom report - quotes breakdown
                const rows = [
                    'Quote ID,Case ID,Procedure Name,Cost Min,Cost Max,Average Cost,Currency,Status,Created Date',
                    ...quotes.map(q => [
                        q.id.slice(0, 8),
                        q.caseId.slice(0, 8),
                        `"${q.procedureName || 'N/A'}"`,
                        `$${q.costMin.toFixed(2)}`,
                        `$${q.costMax.toFixed(2)}`,
                        `$${((q.costMin + q.costMax) / 2).toFixed(2)}`,
                        q.currency || 'USD',
                        q.status,
                        format(q.createdAt, 'yyyy-MM-dd'),
                    ].join(',')),
                ];
                csvContent = [
                    'Hospital Analytics - Quotes Report',
                    `Generated: ${new Date().toISOString()}`,
                    `Hospital: ${hospitalUser.hospital.name}`,
                    `Date Range: ${format(startDate, 'yyyy-MM-dd')} to ${format(endDate, 'yyyy-MM-dd')}`,
                    '',
                    ...rows,
                ].join('\n');
            }

            const buffer = Buffer.from(csvContent, 'utf-8');
            const filename = `analytics-${reportType}-${format(new Date(), 'yyyy-MM-dd')}.csv`;

            return new NextResponse(buffer, {
                headers: {
                    'Content-Type': 'text/csv; charset=utf-8',
                    'Content-Disposition': `attachment; filename="${filename}"`,
                },
            });
        } else {
            // JSON format
            const analyticsData = {
                hospital: {
                    id: hospitalUser.hospital.id,
                    name: hospitalUser.hospital.name,
                },
                dateRange: {
                    start: format(startDate, 'yyyy-MM-dd'),
                    end: format(endDate, 'yyyy-MM-dd'),
                },
                generatedAt: new Date().toISOString(),
                summary: {
                    totalCases: assignments.length,
                    totalQuotes: quotes.length,
                    acceptedQuotes: acceptedQuotes.length,
                    pendingQuotes: quotes.filter((q) => q.status === 'PENDING').length,
                    rejectedQuotes: quotes.filter((q) => q.status === 'REJECTED').length,
                    quoteConversionRate: parseFloat(quoteConversionRate.toFixed(2)),
                    totalRevenue: parseFloat(totalRevenue.toFixed(2)),
                    averageQuoteValue: acceptedQuotes.length > 0
                        ? parseFloat((totalRevenue / acceptedQuotes.length).toFixed(2))
                        : 0,
                },
                ...(reportType === 'detailed' && {
                    cases: assignments.map(a => ({
                        caseId: a.caseId,
                        patient: {
                            name: a.case.patient?.user?.name,
                            email: a.case.patient?.user?.email,
                            country: a.case.patient?.country,
                        },
                        treatmentType: a.case.treatmentType,
                        status: a.status,
                        assignedDate: a.createdAt,
                        quotes: a.case.quotes.map(q => ({
                            id: q.id,
                            procedureName: q.procedureName,
                            costMin: q.costMin,
                            costMax: q.costMax,
                            currency: q.currency,
                            status: q.status,
                        })),
                    })),
                }),
                ...(reportType === 'custom' && {
                    quotes: quotes.map(q => ({
                        id: q.id,
                        caseId: q.caseId,
                        procedureName: q.procedureName,
                        costMin: q.costMin,
                        costMax: q.costMax,
                        currency: q.currency,
                        status: q.status,
                        createdAt: q.createdAt,
                    })),
                }),
            };

            const filename = `analytics-${reportType}-${format(new Date(), 'yyyy-MM-dd')}.json`;
            return NextResponse.json(analyticsData, {
                headers: {
                    'Content-Disposition': `attachment; filename="${filename}"`,
                },
            });
        }
    } catch (error) {
        console.error('Error exporting analytics:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

