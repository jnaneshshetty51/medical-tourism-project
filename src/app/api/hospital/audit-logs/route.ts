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

function mapAuditLog(log: any) {
    let details: any = undefined;
    if (log.details) {
        try { details = JSON.parse(log.details); } catch {}
    }
    return {
        id: log.id,
        action: log.action,
        category: getCategoryFromResource(log.resource),
        userId: log.userId || '',
        userName: log.user?.name || 'System',
        userEmail: log.user?.email || '',
        userRole: log.user?.role || 'SYSTEM',
        timestamp: log.createdAt.toISOString(),
        ipAddress: log.ipAddress || undefined,
        userAgent: log.userAgent || undefined,
        resourceType: log.resource || undefined,
        resourceId: log.resourceId || undefined,
        success: true,
        details,
    };
}

/**
 * GET /api/hospital/audit-logs
 * Returns audit logs scoped to hospital staff activity
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1', 10);
        const pageSize = parseInt(searchParams.get('pageSize') || '20', 10);
        const action = searchParams.get('action');
        const resourceType = searchParams.get('resourceType');
        const resourceId = searchParams.get('resourceId');
        const userId = searchParams.get('userId');
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');
        const search = searchParams.get('search');

        // Get hospital staff user IDs
        const hospitalUsers = await prisma.hospitalUser.findMany({
            where: { hospitalId },
            select: { userId: true },
        });
        const staffIds = [
            ...hospitalUsers.map((u) => u.userId),
            session!.user!.id,
        ];

        const whereClause: any = {
            userId: userId ? userId : { in: staffIds },
        };

        if (action) whereClause.action = action;
        if (resourceType) whereClause.resource = resourceType;
        if (resourceId) whereClause.resourceId = resourceId;
        if (startDate || endDate) {
            whereClause.createdAt = {};
            if (startDate) whereClause.createdAt.gte = new Date(startDate);
            if (endDate) whereClause.createdAt.lte = new Date(endDate);
        }

        const [total, logs] = await Promise.all([
            prisma.auditLog.count({ where: whereClause }),
            prisma.auditLog.findMany({
                where: whereClause,
                include: { user: { select: { id: true, name: true, email: true, role: true } } },
                orderBy: { createdAt: 'desc' },
                skip: (page - 1) * pageSize,
                take: pageSize,
            }),
        ]);

        let mapped = logs.map(mapAuditLog);

        if (search) {
            const lower = search.toLowerCase();
            mapped = mapped.filter(
                (l) =>
                    l.userName.toLowerCase().includes(lower) ||
                    l.action.toLowerCase().includes(lower) ||
                    l.resourceType?.toLowerCase().includes(lower)
            );
        }

        return NextResponse.json({
            logs: mapped,
            total,
            page,
            pageSize,
            hasMore: page * pageSize < total,
        });
    } catch (error: any) {
        console.error('Error fetching audit logs:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
