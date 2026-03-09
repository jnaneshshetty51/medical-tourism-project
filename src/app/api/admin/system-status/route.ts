import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export async function GET() {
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

    // Check database health
    let dbStatus = 'operational';
    try {
        await prisma.$queryRaw`SELECT 1`;
    } catch {
        dbStatus = 'degraded';
    }

    const [totalUsers, activeCases, totalHospitals, activeDoctors] = await Promise.all([
        prisma.user.count(),
        prisma.case.count({
            where: { status: { in: ['IN_PROGRESS', 'CONFIRMED', 'ACCEPTED'] } },
        }),
        prisma.hospital.count(),
        prisma.doctor.count({ where: { isActive: true } }),
    ]);

    return NextResponse.json({
        status: dbStatus === 'operational' ? 'healthy' : 'degraded',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        stats: {
            users: totalUsers,
            activeCases,
            hospitals: totalHospitals,
            doctors: activeDoctors,
        },
        services: {
            database: dbStatus,
            api: 'operational',
            storage: 'operational',
            email: 'operational',
        },
    });
}
