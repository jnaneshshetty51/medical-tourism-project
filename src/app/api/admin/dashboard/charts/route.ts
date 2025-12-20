import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const timeRange = searchParams.get('range') || '7d';
        const customStartDate = searchParams.get('startDate');
        const customEndDate = searchParams.get('endDate');

        const now = new Date();
        now.setHours(23, 59, 59, 999);

        // Calculate date range
        let startDate: Date;
        let endDate: Date = now;

        switch (timeRange) {
            case 'today':
                startDate = new Date(now);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '7d':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '30d':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '90d':
                startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'mtd':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'ytd':
                startDate = new Date(now.getFullYear(), 0, 1);
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'custom':
                if (customStartDate && customEndDate) {
                    startDate = new Date(customStartDate);
                    startDate.setHours(0, 0, 0, 0);
                    endDate = new Date(customEndDate);
                    endDate.setHours(23, 59, 59, 999);
                } else {
                    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    startDate.setHours(0, 0, 0, 0);
                }
                break;
            case 'all':
            default:
                startDate = new Date(0);
                break;
        }

        // Determine grouping interval based on time range
        const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        const groupBy = daysDiff <= 7 ? 'day' : daysDiff <= 90 ? 'week' : 'month';

        // Fetch all necessary data in parallel
        const [
            payments,
            cases,
            quotes,
            treatments,
            destinations,
            paymentStatuses,
            caseSources,
            staffAssignments,
            hospitalStats,
            monthlyData,
            doctorAssignmentsData
        ] = await Promise.all([
            // Payments for revenue trend
            prisma.payment.findMany({
                where: {
                    status: 'SUCCESS',
                    createdAt: { gte: startDate, lte: endDate }
                },
                select: { amount: true, createdAt: true }
            }),
            // Cases for various charts
            prisma.case.findMany({
                where: { createdAt: { gte: startDate, lte: endDate } },
                select: {
                    status: true,
                    treatmentType: true,
                    destinationCity: true,
                    source: true,
                    createdAt: true,
                    assignedToId: true,
                    patient: {
                        select: { country: true }
                    }
                }
            }),
            // Quotes for conversion funnel
            prisma.quote.findMany({
                where: { createdAt: { gte: startDate, lte: endDate } },
                select: { status: true, createdAt: true, caseId: true }
            }),
            // Treatment types
            prisma.case.groupBy({
                by: ['treatmentType'],
                where: {
                    createdAt: { gte: startDate, lte: endDate },
                    treatmentType: { not: null }
                },
                _count: { treatmentType: true }
            }),
            // Destinations
            prisma.case.groupBy({
                by: ['destinationCity'],
                where: {
                    createdAt: { gte: startDate, lte: endDate },
                    destinationCity: { not: null }
                },
                _count: { destinationCity: true }
            }),
            // Payment statuses
            prisma.payment.groupBy({
                by: ['status'],
                where: { createdAt: { gte: startDate, lte: endDate } },
                _count: { status: true }
            }),
            // Case sources
            prisma.case.groupBy({
                by: ['source'],
                where: {
                    createdAt: { gte: startDate, lte: endDate },
                    source: { not: null }
                },
                _count: { source: true }
            }),
            // Staff assignments
            prisma.case.groupBy({
                by: ['assignedToId'],
                where: {
                    createdAt: { gte: startDate, lte: endDate },
                    assignedToId: { not: null }
                },
                _count: { assignedToId: true }
            }),
            prisma.caseHospitalAssignment.findMany({
                where: { createdAt: { gte: startDate, lte: endDate } },
                include: {
                    hospital: { select: { name: true } },
                    case: {
                        select: {
                            status: true,
                            quotes: {
                                select: { id: true, createdAt: true },
                                orderBy: { createdAt: 'asc' },
                                take: 1
                            }
                        }
                    }
                }
            }),
            // Monthly comparison data (last 12 months)
            prisma.case.findMany({
                where: {
                    createdAt: {
                        gte: new Date(now.getFullYear(), now.getMonth() - 11, 1)
                    }
                },
                select: {
                    createdAt: true,
                    payments: {
                        where: { status: 'SUCCESS' },
                        select: { amount: true }
                    },
                    quotes: { select: { id: true } }
                }
            }),
            // Doctor assignments for performance tracking
            prisma.caseAssignment.findMany({
                where: { createdAt: { gte: startDate, lte: endDate } },
                include: {
                    doctor: {
                        select: { name: true, hospital: { select: { name: true } } }
                    },
                    case: {
                        select: {
                            createdAt: true,
                            hospitalAssignments: {
                                where: { medicalOpinion: { not: null } },
                                select: { updatedAt: true } // Proxy for when opinion was submitted
                            }
                        }
                    }
                }
            })
        ]);

        // Process revenue trend data
        const revenueTrend = processTimeSeriesData(
            payments,
            groupBy,
            startDate,
            endDate,
            (p) => p.amount
        );

        // Process case status funnel
        const caseStatusFunnel = [
            { stage: 'New', count: cases.filter(c => c.status === 'NEW').length },
            { stage: 'Quote Shared', count: cases.filter(c => c.status === 'QUOTE_SHARED').length },
            { stage: 'In Progress', count: cases.filter(c => c.status === 'IN_PROGRESS').length },
            { stage: 'Payment Pending', count: cases.filter(c => c.status === 'PAYMENT_PENDING').length },
            { stage: 'Completed', count: cases.filter(c => c.status === 'COMPLETED').length },
            { stage: 'Closed', count: cases.filter(c => c.status === 'CLOSED').length },
        ];

        // Treatment type distribution
        const treatmentDistribution = treatments.map(t => ({
            name: t.treatmentType || 'Unknown',
            value: t._count.treatmentType
        }));

        // Destination distribution (for heatmap-like visualization)
        const destinationDistribution = destinations.map(d => ({
            name: d.destinationCity || 'Unknown',
            value: d._count.destinationCity
        }));

        // Payment status breakdown
        const paymentStatusBreakdown = paymentStatuses.map(p => ({
            name: p.status,
            value: p._count.status
        }));

        // Quote conversion funnel
        const totalQuotes = quotes.length;
        const acceptedQuotes = quotes.filter(q => q.status === 'ACCEPTED').length;
        const rejectedQuotes = quotes.filter(q => q.status === 'REJECTED').length;
        const pendingQuotes = quotes.filter(q => q.status === 'PENDING').length;

        const quoteConversionFunnel = [
            { stage: 'Quotes Shared', count: totalQuotes },
            { stage: 'Accepted', count: acceptedQuotes },
            { stage: 'Rejected', count: rejectedQuotes },
            { stage: 'Pending', count: pendingQuotes },
        ];

        // Monthly comparison
        const monthlyComparison = processMonthlyComparison(monthlyData);

        // Staff workload distribution
        const staffWorkload = await Promise.all(
            staffAssignments.map(async (sa) => {
                const staff = await prisma.user.findUnique({
                    where: { id: sa.assignedToId! },
                    select: { name: true }
                });
                const appointments = await prisma.appointment.count({
                    where: {
                        case: { assignedToId: sa.assignedToId },
                        createdAt: { gte: startDate, lte: endDate }
                    }
                });
                return {
                    name: staff?.name || 'Unknown',
                    cases: sa._count.assignedToId,
                    appointments
                };
            })
        );

        // Hospital performance
        const hospitalPerformanceMap = new Map<string, {
            cases: number;
            quotes: number;
            name: string;
            totalResponseTime: number;
            responseCount: number;
            conversions: number;
        }>();

        hospitalStats.forEach(assignment => {
            const hospitalName = assignment.hospital?.name || 'Unknown';
            if (!hospitalPerformanceMap.has(hospitalName)) {
                hospitalPerformanceMap.set(hospitalName, {
                    cases: 0,
                    quotes: 0,
                    name: hospitalName,
                    totalResponseTime: 0,
                    responseCount: 0,
                    conversions: 0
                });
            }
            const stats = hospitalPerformanceMap.get(hospitalName)!;
            stats.cases += 1;
            stats.quotes += assignment.case.quotes.length;

            // Response Time (Assignment -> First Quote)
            if (assignment.case.quotes.length > 0) {
                const firstQuote = assignment.case.quotes[0];
                const responseHours = (firstQuote.createdAt.getTime() - assignment.createdAt.getTime()) / (1000 * 60 * 60);
                if (responseHours >= 0) {
                    stats.totalResponseTime += responseHours;
                    stats.responseCount++;
                }
            }

            // Conversion (Treatment Scheduled+)
            const convertedStatuses = ['TREATMENT_SCHEDULED', 'BOOKED', 'COMPLETED', 'CLOSED'];
            if (convertedStatuses.includes(assignment.case.status)) {
                stats.conversions++;
            }
        });

        const hospitalPerformance = Array.from(hospitalPerformanceMap.values()).map(h => ({
            name: h.name,
            cases: h.cases,
            quotes: h.quotes,
            avgResponseTime: h.responseCount > 0 ? Math.round(h.totalResponseTime / h.responseCount) : 0, // In hours
            conversionRate: h.cases > 0 ? Math.round((h.conversions / h.cases) * 100) : 0
        }));

        // Doctor Performance
        const doctorStatsMap = new Map<string, {
            name: string;
            hospital: string;
            cases: number;
            totalResponseTime: number;
            responseCount: number;
        }>();

        const doctorAssignments = doctorAssignmentsData as any[];

        doctorAssignments.forEach(assignment => {
            const doctorName = assignment.doctor?.name || 'Unknown';
            const hospitalName = assignment.doctor?.hospital?.name || 'Unknown';
            const key = `${doctorName}-${hospitalName}`;

            if (!doctorStatsMap.has(key)) {
                doctorStatsMap.set(key, {
                    name: doctorName,
                    hospital: hospitalName,
                    cases: 0,
                    totalResponseTime: 0,
                    responseCount: 0
                });
            }

            const stats = doctorStatsMap.get(key)!;
            stats.cases++;

            // Check for medical opinion submission
            const relatedHospitalAssignment = assignment.case.hospitalAssignments[0];
            if (relatedHospitalAssignment && relatedHospitalAssignment.updatedAt) {
                if (relatedHospitalAssignment.updatedAt) {
                    const responseH = (new Date(relatedHospitalAssignment.updatedAt).getTime() - new Date((assignment as any).createdAt).getTime()) / (1000 * 60 * 60);
                    if (responseH >= 0 && responseH < 1000) { // Filter outliers
                        stats.totalResponseTime += responseH;
                        stats.responseCount++;
                    }
                }
            }
        });

        const doctorPerformance = Array.from(doctorStatsMap.values()).map(d => ({
            name: d.name,
            hospital: d.hospital,
            cases: d.cases,
            avgResponseTime: d.responseCount > 0 ? Math.round(d.totalResponseTime / d.responseCount) : 0
        })).sort((a, b) => b.cases - a.cases).slice(0, 10); // Top 10 by volume

        // Patient acquisition source
        const patientAcquisitionSource = caseSources.map(s => ({
            name: s.source || 'Unknown',
            value: s._count.source
        }));

        return NextResponse.json({
            revenueTrend,
            caseStatusFunnel,
            treatmentDistribution,
            destinationDistribution,
            paymentStatusBreakdown,
            quoteConversionFunnel,
            monthlyComparison,
            staffWorkload,
            hospitalPerformance,
            patientAcquisitionSource,
            doctorPerformance,
            enrichedFunnel: {
                funnel: quoteConversionFunnel,
                dropOffs: [
                    { stage: 'Quotes Shared > Accepted', rate: totalQuotes > 0 ? Math.round(((totalQuotes - acceptedQuotes) / totalQuotes) * 100) : 0 },
                    { stage: 'Accepted > Treatment', rate: 0 } // Placeholder for future logic
                ]
            }
        });
    } catch (error) {
        console.error('Error fetching chart data:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

function processTimeSeriesData<T>(
    data: T[],
    groupBy: 'day' | 'week' | 'month',
    startDate: Date,
    endDate: Date,
    valueExtractor: (item: T) => number
): Array<{ date: string; value: number; sortKey?: string }> {
    const grouped = new Map<string, number>();

    data.forEach(item => {
        const date = new Date((item as any).createdAt);
        let key: string;

        if (groupBy === 'day') {
            key = date.toISOString().split('T')[0];
        } else if (groupBy === 'week') {
            const weekStart = new Date(date);
            weekStart.setDate(date.getDate() - date.getDay());
            key = weekStart.toISOString().split('T')[0];
        } else {
            key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        }

        grouped.set(key, (grouped.get(key) || 0) + valueExtractor(item));
    });

    return Array.from(grouped.entries())
        .map(([sortKey, value]) => {
            // Format date for display
            let formattedDate = sortKey;
            if (groupBy === 'day') {
                const d = new Date(sortKey);
                formattedDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            } else if (groupBy === 'week') {
                const d = new Date(sortKey);
                formattedDate = `Week of ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
            } else {
                const [year, month] = sortKey.split('-');
                formattedDate = new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            }
            return { date: formattedDate, value, sortKey };
        })
        .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
        .map(({ date, value }) => ({ date, value })); // Remove sortKey from final output
}

function processMonthlyComparison(data: any[]): Array<{
    month: string;
    cases: number;
    revenue: number;
    quotes: number;
}> {
    const monthly = new Map<string, { cases: number; revenue: number; quotes: number }>();

    data.forEach(item => {
        const date = new Date(item.createdAt);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

        if (!monthly.has(key)) {
            monthly.set(key, { cases: 0, revenue: 0, quotes: 0 });
        }

        const stats = monthly.get(key)!;
        stats.cases += 1;
        stats.revenue += item.payments.reduce((sum: number, p: any) => sum + p.amount, 0);
        stats.quotes += item.quotes.length;
    });

    return Array.from(monthly.entries())
        .map(([month, stats]) => ({
            month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
            ...stats
        }))
        .sort((a, b) => a.month.localeCompare(b.month))
        .slice(-12); // Last 12 months
}

