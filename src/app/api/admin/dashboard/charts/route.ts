import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { subDays, startOfDay, endOfDay, format } from 'date-fns';

export async function GET(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { role: true },
    });

    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'STAFF')) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '7d';

    let days = 7;
    if (period === '24h') days = 1;
    else if (period === '30d') days = 30;
    else if (period === '90d') days = 90;

    const dates = Array.from({ length: days }, (_, i) =>
        subDays(new Date(), days - 1 - i)
    );

    const [usersData, casesData, revenueData] = await Promise.all([
        Promise.all(
            dates.map(async (date) => {
                const count = await prisma.user.count({
                    where: { createdAt: { gte: startOfDay(date), lte: endOfDay(date) } },
                });
                return { date: format(date, 'yyyy-MM-dd'), value: count };
            })
        ),
        Promise.all(
            dates.map(async (date) => {
                const count = await prisma.case.count({
                    where: { createdAt: { gte: startOfDay(date), lte: endOfDay(date) } },
                });
                return { date: format(date, 'yyyy-MM-dd'), value: count };
            })
        ),
        Promise.all(
            dates.map(async (date) => {
                const result = await prisma.payment.aggregate({
                    _sum: { amount: true },
                    where: {
                        createdAt: { gte: startOfDay(date), lte: endOfDay(date) },
                        status: 'PAID',
                    },
                });
                return { date: format(date, 'yyyy-MM-dd'), value: result._sum.amount ?? 0 };
            })
        ),
    ]);

    return NextResponse.json({
        period,
        revenue: revenueData,
        users: usersData,
        cases: casesData,
    });
}
