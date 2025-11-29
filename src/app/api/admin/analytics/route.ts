import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { startOfMonth, subMonths, format, parseISO, startOfDay, endOfDay } from 'date-fns';

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== 'SUPER_ADMIN') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const startDateParam = searchParams.get('startDate');
    const endDateParam = searchParams.get('endDate');

    const startDate = startDateParam ? startOfDay(parseISO(startDateParam)) : subMonths(new Date(), 6);
    const endDate = endDateParam ? endOfDay(parseISO(endDateParam)) : endOfDay(new Date());

    try {
        const type = searchParams.get('type'); // 'revenue', 'patients', 'treatments', or null (all)

        let revenueData: any[] = [];
        let acquisitionData: any[] = [];
        let countryData: any[] = [];
        let genderData: any[] = [];
        let treatmentData: any[] = [];
        let destinationData: any[] = [];
        let summary: any = {};

        // 1. Revenue Analytics
        if (!type || type === 'revenue') {
            const payments = await prisma.payment.findMany({
                where: {
                    status: 'SUCCESS',
                    createdAt: { gte: startDate, lte: endDate }
                },
                select: { amount: true, createdAt: true }
            });

            const revenueByDate: Record<string, number> = {};
            payments.forEach(p => {
                const date = format(p.createdAt, 'yyyy-MM-dd');
                revenueByDate[date] = (revenueByDate[date] || 0) + p.amount;
            });

            revenueData = Object.entries(revenueByDate).map(([date, amount]) => ({ date, amount }));

            if (!summary.totalRevenue) {
                summary.totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
            }
        }

        // 2. Patient Acquisition
        if (!type || type === 'patients') {
            const patients = await prisma.user.findMany({
                where: {
                    role: 'PATIENT',
                    createdAt: { gte: startDate, lte: endDate }
                },
                select: { createdAt: true, country: true, gender: true }
            });

            const patientsByDate: Record<string, number> = {};
            const patientsByCountry: Record<string, number> = {};
            const patientsByGender: Record<string, number> = {};

            patients.forEach(p => {
                const date = format(p.createdAt, 'yyyy-MM-dd');
                patientsByDate[date] = (patientsByDate[date] || 0) + 1;

                if (p.country) patientsByCountry[p.country] = (patientsByCountry[p.country] || 0) + 1;
                if (p.gender) patientsByGender[p.gender] = (patientsByGender[p.gender] || 0) + 1;
            });

            acquisitionData = Object.entries(patientsByDate).map(([date, count]) => ({ date, count }));
            countryData = Object.entries(patientsByCountry).map(([name, value]) => ({ name, value }));
            genderData = Object.entries(patientsByGender).map(([name, value]) => ({ name, value }));

            summary.totalPatients = patients.length;
        }

        // 3. Treatment Trends
        if (!type || type === 'treatments') {
            const cases = await prisma.case.findMany({
                where: {
                    createdAt: { gte: startDate, lte: endDate }
                },
                select: { treatmentType: true, destinationCity: true }
            });

            const treatmentCounts: Record<string, number> = {};
            const destinationCounts: Record<string, number> = {};

            cases.forEach(c => {
                if (c.treatmentType) treatmentCounts[c.treatmentType] = (treatmentCounts[c.treatmentType] || 0) + 1;
                if (c.destinationCity) destinationCounts[c.destinationCity] = (destinationCounts[c.destinationCity] || 0) + 1;
            });

            treatmentData = Object.entries(treatmentCounts)
                .map(([name, value]) => ({ name, value }))
                .sort((a, b) => b.value - a.value)
                .slice(0, 10); // Show top 10 instead of 5

            destinationData = Object.entries(destinationCounts)
                .map(([name, value]) => ({ name, value }))
                .sort((a, b) => b.value - a.value)
                .slice(0, 10); // Show top 10 instead of 5

            summary.totalCases = cases.length;
        }

        // 8. Conversion Funnel
        if (!type || type === 'conversion') {
            // Count enquiries (cases created)
            const enquiries = await prisma.case.count({
                where: { createdAt: { gte: startDate, lte: endDate } }
            });

            // Cases (same as enquiries for this system)
            const cases = enquiries;

            // Quotes shared
            const quotes = await prisma.quote.count({
                where: { createdAt: { gte: startDate, lte: endDate } }
            });

            // Accepted quotes
            const acceptedQuotes = await prisma.quote.count({
                where: {
                    status: 'ACCEPTED',
                    createdAt: { gte: startDate, lte: endDate }
                }
            });

            // Completed payments
            const completedPayments = await prisma.payment.count({
                where: {
                    status: 'SUCCESS',
                    createdAt: { gte: startDate, lte: endDate }
                }
            });

            summary.funnelData = [
                { name: 'Enquiries', value: enquiries },
                { name: 'Cases Created', value: cases },
                { name: 'Quotes Shared', value: quotes },
                { name: 'Quotes Accepted', value: acceptedQuotes },
                { name: 'Payments Completed', value: completedPayments },
            ];
        }

        // 4. Case Status Analytics
        if (!type || type === 'cases') {
            const caseStatusCounts = await prisma.case.groupBy({
                by: ['status'],
                where: {
                    createdAt: { gte: startDate, lte: endDate },
                },
                _count: {
                    status: true,
                },
            });

            summary.caseStatusDistribution = caseStatusCounts.reduce((acc, item) => {
                acc[item.status] = item._count.status;
                return acc;
            }, {} as Record<string, number>);
        }

        // 5. Quote Analytics
        if (!type || type === 'quotes') {
            const quotes = await prisma.quote.findMany({
                where: {
                    createdAt: { gte: startDate, lte: endDate },
                },
                select: {
                    status: true,
                    caseId: true,
                    costMin: true,
                    costMax: true,
                    currency: true,
                },
            });

            const quoteStatusCounts = quotes.reduce((acc, q) => {
                acc[q.status] = (acc[q.status] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            const acceptedQuotes = quotes.filter((q) => q.status === 'ACCEPTED');
            const totalQuotes = quotes.length;
            const conversionRate = totalQuotes > 0 ? (acceptedQuotes.length / totalQuotes) * 100 : 0;

            const averageQuoteAmount = acceptedQuotes.length > 0
                ? acceptedQuotes.reduce((sum, q) => sum + (q.costMin + q.costMax) / 2, 0) / acceptedQuotes.length
                : 0;

            summary.quoteStats = {
                total: totalQuotes,
                accepted: acceptedQuotes.length,
                rejected: quotes.filter((q) => q.status === 'REJECTED').length,
                pending: quotes.filter((q) => q.status === 'PENDING').length,
                conversionRate: parseFloat(conversionRate.toFixed(2)),
                averageQuoteAmount: parseFloat(averageQuoteAmount.toFixed(2)),
                statusDistribution: quoteStatusCounts,
            };
        }

        // 6. Payment Analytics
        if (!type || type === 'payments') {
            const payments = await prisma.payment.findMany({
                where: {
                    createdAt: { gte: startDate, lte: endDate },
                },
                select: {
                    status: true,
                    amount: true,
                    type: true,
                    currency: true,
                },
            });

            const paymentStatusCounts = payments.reduce((acc, p) => {
                acc[p.status] = (acc[p.status] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);

            const paymentTypeCounts = payments.reduce((acc, p) => {
                if (p.type) {
                    acc[p.type] = (acc[p.type] || 0) + 1;
                }
                return acc;
            }, {} as Record<string, number>);

            const successfulPayments = payments.filter((p) => p.status === 'SUCCESS');
            const totalRevenue = successfulPayments.reduce((sum, p) => sum + p.amount, 0);
            const averagePaymentAmount = successfulPayments.length > 0
                ? totalRevenue / successfulPayments.length
                : 0;

            summary.paymentStats = {
                total: payments.length,
                successful: successfulPayments.length,
                pending: payments.filter((p) => p.status === 'PENDING').length,
                failed: payments.filter((p) => p.status === 'FAILED').length,
                totalRevenue: parseFloat(totalRevenue.toFixed(2)),
                averagePaymentAmount: parseFloat(averagePaymentAmount.toFixed(2)),
                statusDistribution: paymentStatusCounts,
                typeDistribution: paymentTypeCounts,
            };
        }

        // 7. Activity Timeline (cases created over time)
        if (!type || type === 'activity') {
            const cases = await prisma.case.findMany({
                where: {
                    createdAt: { gte: startDate, lte: endDate },
                },
                select: {
                    createdAt: true,
                    status: true,
                },
                orderBy: { createdAt: 'asc' },
            });

            const casesByDate: Record<string, number> = {};
            cases.forEach((c) => {
                const date = format(c.createdAt, 'yyyy-MM-dd');
                casesByDate[date] = (casesByDate[date] || 0) + 1;
            });

            summary.activityTimeline = Object.entries(casesByDate).map(([date, count]) => ({
                date,
                count,
            }));
        }

        // Calculate revenue by treatment and destination if needed
        let revenueByTreatment: { treatment: string; revenue: number }[] = [];
        let revenueByDestination: { destination: string; revenue: number }[] = [];

        if (!type || type === 'treatments' || type === 'revenue') {
            const paymentsWithCases = await prisma.payment.findMany({
                where: {
                    status: 'SUCCESS',
                    createdAt: { gte: startDate, lte: endDate }
                },
                include: {
                    case: {
                        select: {
                            treatmentType: true,
                            destinationCity: true,
                        }
                    }
                }
            });

            const treatmentRevenue: Record<string, number> = {};
            const destinationRevenue: Record<string, number> = {};

            paymentsWithCases.forEach(p => {
                if (p.case.treatmentType) {
                    treatmentRevenue[p.case.treatmentType] = (treatmentRevenue[p.case.treatmentType] || 0) + p.amount;
                }
                if (p.case.destinationCity) {
                    destinationRevenue[p.case.destinationCity] = (destinationRevenue[p.case.destinationCity] || 0) + p.amount;
                }
            });

            revenueByTreatment = Object.entries(treatmentRevenue)
                .map(([treatment, revenue]) => ({ treatment, revenue }))
                .sort((a, b) => b.revenue - a.revenue);

            revenueByDestination = Object.entries(destinationRevenue)
                .map(([destination, revenue]) => ({ destination, revenue }))
                .sort((a, b) => b.revenue - a.revenue);
        }

        return NextResponse.json({
            revenueData,
            acquisitionData,
            countryData,
            genderData,
            treatmentData,
            destinationData,
            revenueByTreatment,
            revenueByDestination,
            summary,
        });

    } catch (error) {
        console.error('Analytics error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
