import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';

function getCategoryFromResource(resource: string): string {
    const r = resource?.toLowerCase() || '';
    if (r.includes('session') || r.includes('login') || r.includes('auth')) return 'AUTHENTICATION';
    if (r.includes('case') || r.includes('document') || r.includes('escalation')) return 'CASE_MANAGEMENT';
    if (r.includes('payment') || r.includes('quote') || r.includes('invoice')) return 'FINANCIAL';
    if (r.includes('user') || r.includes('setting') || r.includes('system')) return 'SYSTEM';
    return 'DATA_ACCESS';
}

/**
 * GET /api/hospital/audit-logs/stats
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);

        const hospitalUsers = await prisma.hospitalUser.findMany({
            where: { hospitalId },
            select: { userId: true },
        });
        const staffIds = [
            ...hospitalUsers.map((u) => u.userId),
            session!.user!.id,
        ];

        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const [totalLogs, recentActivity, byActionGroups, allLogs] = await Promise.all([
            prisma.auditLog.count({ where: { userId: { in: staffIds } } }),
            prisma.auditLog.count({ where: { userId: { in: staffIds }, createdAt: { gte: yesterday } } }),
            prisma.auditLog.groupBy({
                by: ['action'],
                where: { userId: { in: staffIds } },
                _count: { _all: true },
            }),
            prisma.auditLog.findMany({
                where: { userId: { in: staffIds } },
                select: { resource: true },
            }),
        ]);

        const byCategory: Record<string, number> = {
            AUTHENTICATION: 0, DATA_ACCESS: 0, CASE_MANAGEMENT: 0, FINANCIAL: 0, SYSTEM: 0,
        };
        allLogs.forEach((log) => {
            const cat = getCategoryFromResource(log.resource);
            byCategory[cat] = (byCategory[cat] || 0) + 1;
        });

        const byAction: Record<string, number> = {};
        byActionGroups.forEach((g) => {
            byAction[g.action] = g._count._all;
        });

        return NextResponse.json({
            totalLogs,
            byCategory,
            byAction,
            recentActivity,
            failedActions: 0,
        });
    } catch (error: any) {
        console.error('Error fetching audit log stats:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
