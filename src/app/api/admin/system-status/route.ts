import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Mock system status data
    // In a real app, this would check DB connection, Redis, etc.
    const statusData = {
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        stats: {
            users: 1250,
            activeCases: 48,
            hospitals: 15,
            doctors: 86
        },
        services: {
            database: 'operational',
            api: 'operational',
            storage: 'operational',
            email: 'operational'
        }
    };

    return NextResponse.json(statusData);
}
