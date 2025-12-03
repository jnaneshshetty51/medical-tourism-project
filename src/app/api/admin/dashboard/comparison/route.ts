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
        const comparisonType = searchParams.get('type') || 'period'; // period, yoy, mom, wow
        const timeRange = searchParams.get('range') || '7d';

        const now = new Date();
        now.setHours(23, 59, 59, 999);

        // Calculate current period dates
        let currentStart: Date;
        let currentEnd: Date = now;
        let previousStart: Date;
        let previousEnd: Date;

        switch (timeRange) {
            case 'today':
                currentStart = new Date(now);
                currentStart.setHours(0, 0, 0, 0);
                previousStart = new Date(now.getTime() - 24 * 60 * 60 * 1000);
                previousStart.setHours(0, 0, 0, 0);
                previousEnd = new Date(previousStart);
                previousEnd.setHours(23, 59, 59, 999);
                break;
            case '7d':
                currentStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                currentStart.setHours(0, 0, 0, 0);
                previousStart = new Date(currentStart.getTime() - 7 * 24 * 60 * 60 * 1000);
                previousStart.setHours(0, 0, 0, 0);
                previousEnd = new Date(currentStart.getTime() - 1);
                previousEnd.setHours(23, 59, 59, 999);
                break;
            case '30d':
                currentStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                currentStart.setHours(0, 0, 0, 0);
                previousStart = new Date(currentStart.getTime() - 30 * 24 * 60 * 60 * 1000);
                previousStart.setHours(0, 0, 0, 0);
                previousEnd = new Date(currentStart.getTime() - 1);
                previousEnd.setHours(23, 59, 59, 999);
                break;
            case '90d':
                currentStart = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                currentStart.setHours(0, 0, 0, 0);
                previousStart = new Date(currentStart.getTime() - 90 * 24 * 60 * 60 * 1000);
                previousStart.setHours(0, 0, 0, 0);
                previousEnd = new Date(currentStart.getTime() - 1);
                previousEnd.setHours(23, 59, 59, 999);
                break;
            case 'mtd':
                currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
                currentStart.setHours(0, 0, 0, 0);
                // Previous month
                previousStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                previousStart.setHours(0, 0, 0, 0);
                previousEnd = new Date(now.getFullYear(), now.getMonth(), 0);
                previousEnd.setHours(23, 59, 59, 999);
                break;
            case 'ytd':
                currentStart = new Date(now.getFullYear(), 0, 1);
                currentStart.setHours(0, 0, 0, 0);
                // Previous year
                previousStart = new Date(now.getFullYear() - 1, 0, 1);
                previousStart.setHours(0, 0, 0, 0);
                previousEnd = new Date(now.getFullYear() - 1, 11, 31);
                previousEnd.setHours(23, 59, 59, 999);
                break;
            default:
                currentStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                currentStart.setHours(0, 0, 0, 0);
                previousStart = new Date(currentStart.getTime() - 7 * 24 * 60 * 60 * 1000);
                previousStart.setHours(0, 0, 0, 0);
                previousEnd = new Date(currentStart.getTime() - 1);
                previousEnd.setHours(23, 59, 59, 999);
        }

        // Override with comparison type if specified
        if (comparisonType === 'yoy') {
            // Year-over-year: same period last year
            currentStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            currentStart.setHours(0, 0, 0, 0);
            previousStart = new Date(now.getFullYear() - 1, currentStart.getMonth(), currentStart.getDate());
            previousStart.setHours(0, 0, 0, 0);
            previousEnd = new Date(previousStart.getTime() + (now.getTime() - currentStart.getTime()));
            previousEnd.setHours(23, 59, 59, 999);
        } else if (comparisonType === 'mom') {
            // Month-over-month: current month vs previous month
            currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
            currentStart.setHours(0, 0, 0, 0);
            previousStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            previousStart.setHours(0, 0, 0, 0);
            previousEnd = new Date(now.getFullYear(), now.getMonth(), 0);
            previousEnd.setHours(23, 59, 59, 999);
        } else if (comparisonType === 'wow') {
            // Week-over-week: current week vs previous week
            const currentWeekStart = new Date(now);
            currentWeekStart.setDate(now.getDate() - now.getDay());
            currentWeekStart.setHours(0, 0, 0, 0);
            currentStart = currentWeekStart;
            previousStart = new Date(currentWeekStart.getTime() - 7 * 24 * 60 * 60 * 1000);
            previousStart.setHours(0, 0, 0, 0);
            previousEnd = new Date(currentWeekStart.getTime() - 1);
            previousEnd.setHours(23, 59, 59, 999);
        }

        // Fetch metrics for both periods in parallel
        const [
            currentMetrics,
            previousMetrics,
        ] = await Promise.all([
            // Current period
            Promise.all([
                prisma.case.count({ where: { createdAt: { gte: currentStart, lte: currentEnd } } }),
                prisma.patient.count({ where: { createdAt: { gte: currentStart, lte: currentEnd } } }),
                prisma.payment.aggregate({
                    where: { status: 'SUCCESS', createdAt: { gte: currentStart, lte: currentEnd } },
                    _sum: { amount: true },
                    _count: { id: true },
                }),
                prisma.quote.count({ where: { createdAt: { gte: currentStart, lte: currentEnd } } }),
                prisma.appointment.count({
                    where: { createdAt: { gte: currentStart, lte: currentEnd } },
                }),
            ]),
            // Previous period
            Promise.all([
                prisma.case.count({ where: { createdAt: { gte: previousStart, lte: previousEnd } } }),
                prisma.patient.count({ where: { createdAt: { gte: previousStart, lte: previousEnd } } }),
                prisma.payment.aggregate({
                    where: { status: 'SUCCESS', createdAt: { gte: previousStart, lte: previousEnd } },
                    _sum: { amount: true },
                    _count: { id: true },
                }),
                prisma.quote.count({ where: { createdAt: { gte: previousStart, lte: previousEnd } } }),
                prisma.appointment.count({
                    where: { createdAt: { gte: previousStart, lte: previousEnd } },
                }),
            ]),
        ]);

        // Calculate percentage changes
        const calculateChange = (current: number, previous: number) => {
            if (previous === 0) {
                return current > 0 ? 100 : 0;
            }
            return ((current - previous) / previous) * 100;
        };

        const metrics = {
            newCases: {
                current: currentMetrics[0],
                previous: previousMetrics[0],
                change: calculateChange(currentMetrics[0], previousMetrics[0]),
            },
            newPatients: {
                current: currentMetrics[1],
                previous: previousMetrics[1],
                change: calculateChange(currentMetrics[1], previousMetrics[1]),
            },
            revenue: {
                current: currentMetrics[2]._sum.amount || 0,
                previous: previousMetrics[2]._sum.amount || 0,
                change: calculateChange(
                    currentMetrics[2]._sum.amount || 0,
                    previousMetrics[2]._sum.amount || 0
                ),
            },
            payments: {
                current: currentMetrics[2]._count.id || 0,
                previous: previousMetrics[2]._count.id || 0,
                change: calculateChange(currentMetrics[2]._count.id || 0, previousMetrics[2]._count.id || 0),
            },
            quotes: {
                current: currentMetrics[3],
                previous: previousMetrics[3],
                change: calculateChange(currentMetrics[3], previousMetrics[3]),
            },
            appointments: {
                current: currentMetrics[4],
                previous: previousMetrics[4],
                change: calculateChange(currentMetrics[4], previousMetrics[4]),
            },
        };

        return NextResponse.json({
            comparisonType,
            timeRange,
            periods: {
                current: {
                    start: currentStart.toISOString(),
                    end: currentEnd.toISOString(),
                },
                previous: {
                    start: previousStart.toISOString(),
                    end: previousEnd.toISOString(),
                },
            },
            metrics,
        });
    } catch (error) {
        console.error('Error fetching comparison data:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

