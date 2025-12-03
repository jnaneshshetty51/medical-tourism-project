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

        // Parse query parameters for time range
        const { searchParams } = new URL(request.url);
        const timeRange = searchParams.get('range') || '7d';
        const customStartDate = searchParams.get('startDate');
        const customEndDate = searchParams.get('endDate');

        const now = new Date();
        now.setHours(23, 59, 59, 999); // End of today

        // Calculate date range based on selection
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
                    // Fallback to 7d if custom dates not provided
                    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    startDate.setHours(0, 0, 0, 0);
                }
                break;
            case 'all':
            default:
                startDate = new Date(0); // Beginning of time
                break;
        }

        // Legacy variables for backward compatibility (7d and 30d)
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        sevenDaysAgo.setHours(0, 0, 0, 0);
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        thirtyDaysAgo.setHours(0, 0, 0, 0);

        // Helper function to safely execute queries
        const safeQuery = async <T>(query: () => Promise<T>, defaultValue: T, queryName?: string): Promise<T> => {
            try {
                return await query();
            } catch (error) {
                console.error(`Query error${queryName ? ` (${queryName})` : ''}:`, error);
                return defaultValue;
            }
        };

        // Parallelize queries with error handling
        const [
            newCases,
            activeCases,
            quotesShared,
            paymentsReceived,
            casesByStatus,
            recentActivity,
            topCountries,
            // Enhanced metrics
            totalPatients,
            newPatients7d,
            newPatients30d,
            allQuotes,
            acceptedQuotes,
            totalRevenue,
            pendingPayments,
            failedPayments,
            refunds7d,
            refunds30d,
            activeAppointments,
            travelRequestsPending,
            documentRequestsPending,
            totalCasesCount,
            closedCases,
            allMessages,
            hospitals,
            hospitalAssignments
        ] = await Promise.all([
            // New cases (within selected range)
            prisma.case.count({
                where: { createdAt: { gte: startDate, lte: endDate } }
            }),
            // Active cases
            prisma.case.count({
                where: { status: { notIn: ['CLOSED', 'COMPLETED'] } }
            }),
            // Quotes shared (within selected range)
            prisma.quote.count({
                where: { createdAt: { gte: startDate, lte: endDate } }
            }),
            // Payments received (within selected range)
            prisma.payment.aggregate({
                where: {
                    status: 'SUCCESS',
                    createdAt: { gte: startDate, lte: endDate }
                },
                _sum: { amount: true }
            }),
            // Cases by status
            prisma.case.groupBy({
                by: ['status'],
                _count: { status: true }
            }),
            // Recent activity
            prisma.case.findMany({
                take: 5,
                orderBy: { createdAt: 'desc' },
                include: { patient: { select: { name: true } } }
            }),
            // Top countries
            prisma.patient.groupBy({
                by: ['country'],
                _count: { country: true },
                orderBy: { _count: { country: 'desc' } },
                take: 5
            }),
            // Total Patients
            prisma.patient.count(),
            // New Patients (within selected range)
            prisma.patient.count({
                where: { createdAt: { gte: startDate, lte: endDate } }
            }),
            // New Patients (30d) - kept for comparison
            prisma.patient.count({
                where: { createdAt: { gte: thirtyDaysAgo } }
            }),
            // All quotes for conversion rate
            prisma.quote.count(),
            // Accepted quotes
            prisma.quote.count({
                where: { status: 'ACCEPTED' }
            }),
            // Total revenue (all time)
            prisma.payment.aggregate({
                where: { status: 'SUCCESS' },
                _sum: { amount: true }
            }),
            // Pending payments
            prisma.payment.aggregate({
                where: { status: 'PENDING' },
                _sum: { amount: true },
                _count: { id: true }
            }),
            // Failed payments
            prisma.payment.aggregate({
                where: { status: 'FAILED' },
                _sum: { amount: true },
                _count: { id: true }
            }),
            // Refunds (within selected range)
            safeQuery(() => prisma.refund.aggregate({
                where: {
                    createdAt: { gte: startDate, lte: endDate },
                    status: 'PROCESSED'
                },
                _sum: { amount: true },
                _count: { id: true }
            }), { _sum: { amount: null }, _count: { id: 0 } }, 'refunds7d'),
            // Refunds (30d)
            safeQuery(() => prisma.refund.aggregate({
                where: {
                    createdAt: { gte: thirtyDaysAgo },
                    status: 'PROCESSED'
                },
                _sum: { amount: true },
                _count: { id: true }
            }), { _sum: { amount: null }, _count: { id: 0 } }, 'refunds30d'),
            // Active appointments (upcoming)
            prisma.appointment.count({
                where: {
                    date: { gte: now },
                    status: { notIn: ['CANCELLED', 'COMPLETED'] }
                }
            }),
            // Travel requests pending
            safeQuery(() => prisma.travelRequest.count({
                where: { status: 'OPEN' }
            }), 0, 'travelRequestsPending'),
            // Document requests pending
            safeQuery(() => prisma.documentRequest.count({
                where: { status: 'PENDING' }
            }), 0, 'documentRequestsPending'),
            // Total cases count
            prisma.case.count(),
            // All cases for resolution time
            prisma.case.findMany({
                where: { status: 'CLOSED' },
                select: { createdAt: true, updatedAt: true }
            }),

            // Messages for response time (within selected range, or last 30d if range is too small)
            prisma.message.findMany({
                where: {
                    createdAt: {
                        gte: timeRange === 'all' ? startDate : (startDate > thirtyDaysAgo ? thirtyDaysAgo : startDate),
                        lte: endDate
                    }
                },
                select: { createdAt: true, caseId: true, senderId: true },
                orderBy: { createdAt: 'asc' }
            }),
            // Hospitals
            prisma.hospital.count(),
            // Hospital assignments
            safeQuery(() => prisma.caseHospitalAssignment.count({
                where: { status: { notIn: ['COMPLETED', 'CANCELLED'] } }
            }), 0, 'hospitalAssignments')
        ]);

        // Calculate derived metrics
        const conversionRate = allQuotes > 0
            ? ((acceptedQuotes / allQuotes) * 100).toFixed(1)
            : '0.0';

        const averageCaseValue = totalCasesCount > 0 && totalRevenue._sum.amount
            ? (totalRevenue._sum.amount / totalCasesCount).toFixed(2)
            : '0.00';

        // Calculate average case resolution time (in days)
        const caseResolutionTimes = closedCases
            .map(c => {
                const diff = c.updatedAt.getTime() - c.createdAt.getTime();
                return diff / (1000 * 60 * 60 * 24); // Convert to days
            });
        const avgResolutionTime = caseResolutionTimes.length > 0
            ? (caseResolutionTimes.reduce((a, b) => a + b, 0) / caseResolutionTimes.length).toFixed(1)
            : '0.0';

        // Calculate average response time (time between first message in case and first staff response)
        // Group messages by case and find first patient message and first staff response
        const caseFirstMessages = new Map<string, Date>();
        const caseFirstStaffResponse = new Map<string, Date>();

        // Get all staff users
        const staffUsers = await prisma.user.findMany({
            where: { role: { in: ['STAFF', 'SUPER_ADMIN'] } },
            select: { id: true }
        });
        const staffIds = new Set(staffUsers.map(u => u.id));

        allMessages.forEach(msg => {
            if (!caseFirstMessages.has(msg.caseId)) {
                caseFirstMessages.set(msg.caseId, msg.createdAt);
            }
            if (staffIds.has(msg.senderId) && !caseFirstStaffResponse.has(msg.caseId)) {
                caseFirstStaffResponse.set(msg.caseId, msg.createdAt);
            }
        });

        const responseTimes: number[] = [];
        caseFirstStaffResponse.forEach((staffTime, caseId) => {
            const patientTime = caseFirstMessages.get(caseId);
            if (patientTime) {
                const diff = staffTime.getTime() - patientTime.getTime();
                responseTimes.push(diff / (1000 * 60)); // Convert to minutes
            }
        });

        const avgResponseTime = responseTimes.length > 0
            ? (responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length).toFixed(0)
            : '0';

        // Staff performance (cases assigned per staff)
        const staffAssignments = await safeQuery(() => prisma.case.groupBy({
            by: ['assignedToId'],
            where: { assignedToId: { not: null } },
            _count: { id: true }
        }), [], 'staffAssignments');

        const staffPerformance = staffAssignments.map(sa => ({
            staffId: sa.assignedToId,
            caseCount: sa._count.id
        }));

        // Performance Metrics Calculations
        // 1. Customer Acquisition Cost (CAC) - Simplified: We'll use a placeholder or calculate based on available data
        // In a real scenario, this would be: Total Marketing Costs / New Customers
        // For now, we'll calculate a basic estimate or use a default
        const marketingCosts = 0; // TODO: Add marketing costs tracking
        const staffCount = await prisma.user.count({ where: { role: 'STAFF' } });
        const averageCasesPerStaff = staffCount > 0 ? (totalCasesCount / staffCount).toFixed(1) : '0.0';
        const cac = newPatients7d > 0 ? (marketingCosts / newPatients7d).toFixed(2) : '0.00';

        // 2. Lifetime Value (LTV) - Average revenue per patient
        const allSuccessfulPayments = await safeQuery(() => prisma.payment.findMany({
            where: { status: 'SUCCESS' },
            select: { amount: true, caseId: true },
        }), [], 'allSuccessfulPayments');
        const totalRevenueAllTime = allSuccessfulPayments.reduce((sum, p) => sum + p.amount, 0);
        const uniquePatientsWithPayments = await safeQuery(() => prisma.case.findMany({
            where: {
                payments: {
                    some: { status: 'SUCCESS' },
                },
            },
            select: { patientId: true },
            distinct: ['patientId'],
        }), [], 'uniquePatientsWithPayments');
        const ltv = uniquePatientsWithPayments.length > 0
            ? (totalRevenueAllTime / uniquePatientsWithPayments.length).toFixed(2)
            : '0.00';

        // 3. Quote-to-Payment conversion rate (percentage of quotes that result in successful payments)
        const quotesWithPayments = await safeQuery(() => prisma.quote.findMany({
            where: {
                status: 'ACCEPTED',
                case: {
                    payments: {
                        some: { status: 'SUCCESS' },
                    },
                },
            },
            select: { id: true },
        }), [], 'quotesWithPayments');
        const quoteToPaymentRate = allQuotes > 0
            ? ((quotesWithPayments.length / allQuotes) * 100).toFixed(2)
            : '0.00';

        // 4. Average response time (already calculated as avgResponseTime)
        // 5. Case resolution time (already calculated as avgResolutionTime)

        // 6. Patient satisfaction score - Average of hospital and service ratings
        const reviews = await safeQuery(() => prisma.caseReview.findMany({
            select: {
                ratingHospital: true,
                ratingService: true,
            },
        }), [], 'reviews');
        let satisfactionScore = '0.0';
        if (reviews.length > 0) {
            const totalRatings = reviews.reduce((sum, r) => sum + r.ratingHospital + r.ratingService, 0);
            const averageRating = totalRatings / (reviews.length * 2); // 2 ratings per review
            satisfactionScore = averageRating.toFixed(1);
        }

        // 7. Net Promoter Score (NPS) - Based on wouldRecommend field
        const allReviews = await safeQuery(() => prisma.caseReview.findMany({
            select: {
                wouldRecommend: true,
            },
        }), [], 'allReviews');
        let nps = '0';
        if (allReviews.length > 0) {
            const promoters = allReviews.filter((r) => r.wouldRecommend === true).length;
            const detractors = allReviews.filter((r) => r.wouldRecommend === false).length;
            const promoterPercentage = (promoters / allReviews.length) * 100;
            const detractorPercentage = (detractors / allReviews.length) * 100;
            const calculatedNps = promoterPercentage - detractorPercentage;
            nps = calculatedNps.toFixed(0);
        }

        return NextResponse.json({
            timeRange: {
                selected: timeRange,
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
            },
            kpi: {
                newCases,
                activeCases,
                quotesShared,
                revenue7Days: paymentsReceived._sum.amount || 0,
                // Enhanced metrics
                totalPatients,
                newPatients7d,
                newPatients30d,
                conversionRate: `${conversionRate}%`,
                averageCaseValue: `$${averageCaseValue}`,
                pendingPaymentsAmount: pendingPayments._sum.amount || 0,
                pendingPaymentsCount: pendingPayments._count.id || 0,
                failedPaymentsAmount: failedPayments._sum.amount || 0,
                failedPaymentsCount: failedPayments._count.id || 0,
                refunds7dAmount: refunds7d._sum.amount || 0,
                refunds7dCount: refunds7d._count.id || 0,
                refunds30dAmount: refunds30d._sum.amount || 0,
                refunds30dCount: refunds30d._count.id || 0,
                activeAppointments,
                travelRequestsPending,
                documentRequestsPending,
                totalHospitals: hospitals,
                activeHospitalAssignments: hospitalAssignments,
                avgResponseTimeMinutes: avgResponseTime,
                avgCaseResolutionDays: avgResolutionTime,
                // Performance Metrics
                customerAcquisitionCost: `$${cac}`,
                lifetimeValue: `$${ltv}`,
                quoteToPaymentConversionRate: `${quoteToPaymentRate}%`,
                patientSatisfactionScore: satisfactionScore,
                netPromoterScore: nps
            },
            charts: {
                casesByStatus,
                topCountries
            },
            recentActivity,
            staffPerformance
        });

    } catch (error) {
        console.error('Error fetching dashboard widgets:', error);
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        return NextResponse.json({ 
            error: errorMessage,
            details: process.env.NODE_ENV === 'development' ? String(error) : undefined
        }, { status: 500 });
    }
}
