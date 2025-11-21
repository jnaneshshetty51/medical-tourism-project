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

        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

        // Parallelize queries
        const [
            newCases,
            activeCases,
            quotesShared,
            paymentsReceived,
            casesByStatus,
            recentActivity,
            topCountries
        ] = await Promise.all([
            // New cases (7 days)
            prisma.case.count({
                where: { createdAt: { gte: sevenDaysAgo } }
            }),
            // Active cases
            prisma.case.count({
                where: { status: { notIn: ['CLOSED'] } } // Assuming CLOSED is the end state
            }),
            // Quotes shared (7 days) - checking case status or quote creation? 
            // Let's count quotes created in last 7 days for now
            prisma.quote.count({
                where: { createdAt: { gte: sevenDaysAgo } }
            }),
            // Payments received (7 days)
            prisma.payment.aggregate({
                where: {
                    status: 'SUCCESS',
                    createdAt: { gte: sevenDaysAgo }
                },
                _sum: { amount: true }
            }),
            // Cases by status
            prisma.case.groupBy({
                by: ['status'],
                _count: { status: true }
            }),
            // Recent activity (new cases for now)
            prisma.case.findMany({
                take: 5,
                orderBy: { createdAt: 'desc' },
                include: { patient: { select: { name: true } } }
            }),
            // Top countries (patients)
            prisma.patient.groupBy({
                by: ['country'],
                _count: { country: true },
                orderBy: { _count: { country: 'desc' } },
                take: 5
            })
        ]);

        return NextResponse.json({
            kpi: {
                newCases,
                activeCases,
                quotesShared,
                revenue7Days: paymentsReceived._sum.amount || 0
            },
            charts: {
                casesByStatus,
                topCountries
            },
            recentActivity
        });

    } catch (error) {
        console.error('Error fetching dashboard widgets:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
