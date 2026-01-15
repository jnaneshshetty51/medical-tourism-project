import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { format, subMonths, startOfDay, endOfDay } from 'date-fns';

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
        const startDateParam = searchParams.get('startDate');
        const endDateParam = searchParams.get('endDate');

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
                            },
                        },
                    },
                },
            },
        });

        // Quote Analytics
        const quotes = assignments.flatMap((a) => a.case.quotes);
        const acceptedQuotes = quotes.filter((q) => q.status === 'ACCEPTED');
        const pendingQuotes = quotes.filter((q) => q.status === 'PENDING');
        const rejectedQuotes = quotes.filter((q) => q.status === 'REJECTED');

        const quoteConversionRate = quotes.length > 0
            ? (acceptedQuotes.length / quotes.length) * 100
            : 0;

        const totalRevenue = acceptedQuotes.reduce(
            (sum, q) => sum + (q.costMin + q.costMax) / 2,
            0
        );

        // Case Status Distribution
        const statusDistribution = assignments.reduce((acc, a) => {
            acc[a.status] = (acc[a.status] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // Patient Demographics
        const patientCountries = assignments.reduce((acc, a) => {
            const country = a.case.patient?.country || 'Unknown';
            acc[country] = (acc[country] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // Treatment Types
        const treatmentTypes = assignments.reduce((acc, a) => {
            const type = a.case.treatmentType || 'Unknown';
            acc[type] = (acc[type] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        // Timeline data (cases per month)
        const timelineData: Record<string, number> = {};
        assignments.forEach((a) => {
            const month = format(a.createdAt, 'yyyy-MM');
            timelineData[month] = (timelineData[month] || 0) + 1;
        });

        // Average quote value
        const averageQuoteValue = acceptedQuotes.length > 0
            ? totalRevenue / acceptedQuotes.length
            : 0;

        return NextResponse.json({
            summary: {
                totalCases: assignments.length,
                totalQuotes: quotes.length,
                acceptedQuotes: acceptedQuotes.length,
                pendingQuotes: pendingQuotes.length,
                rejectedQuotes: rejectedQuotes.length,
                quoteConversionRate: parseFloat(quoteConversionRate.toFixed(2)),
                totalRevenue: parseFloat(totalRevenue.toFixed(2)),
                averageQuoteValue: parseFloat(averageQuoteValue.toFixed(2)),
            },
            statusDistribution,
            patientCountries: Object.entries(patientCountries)
                .map(([name, value]) => ({ name, value }))
                .sort((a, b) => b.value - a.value)
                .slice(0, 10),
            treatmentTypes: Object.entries(treatmentTypes)
                .map(([name, value]) => ({ name, value }))
                .sort((a, b) => b.value - a.value)
                .slice(0, 10),
            timeline: Object.entries(timelineData)
                .map(([date, count]) => ({ date, count }))
                .sort((a, b) => a.date.localeCompare(b.date)),
        });
    } catch (error) {
        console.error('Error fetching hospital analytics:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

