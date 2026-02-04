import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '24h';

    // Mock chart data based on period
    const chartData = {
        period,
        revenue: [
            { date: '2023-11-01', value: 45000 },
            { date: '2023-11-02', value: 52000 },
            { date: '2023-11-03', value: 49000 },
            { date: '2023-11-04', value: 60000 },
            { date: '2023-11-05', value: 55000 },
            { date: '2023-11-06', value: 65000 },
            { date: '2023-11-07', value: 72000 },
        ],
        users: [
            { date: '2023-11-01', value: 12 },
            { date: '2023-11-02', value: 15 },
            { date: '2023-11-03', value: 8 },
            { date: '2023-11-04', value: 20 },
            { date: '2023-11-05', value: 18 },
            { date: '2023-11-06', value: 25 },
            { date: '2023-11-07', value: 22 },
        ]
    };

    return NextResponse.json(chartData);
}
