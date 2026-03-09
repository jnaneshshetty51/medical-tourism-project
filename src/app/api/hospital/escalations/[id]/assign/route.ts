import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';

/**
 * POST /api/hospital/escalations/[id]/assign
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id } = await params;

        const esc = await prisma.caseEscalation.findUnique({ where: { id } });
        if (!esc) return NextResponse.json({ error: 'Escalation not found' }, { status: 404 });

        // Verify access
        const access = await prisma.caseHospitalAssignment.findFirst({ where: { caseId: esc.caseId, hospitalId } });
        if (!access) {
            const quoteAccess = await prisma.quote.findFirst({ where: { caseId: esc.caseId, hospitalId } });
            if (!quoteAccess) return NextResponse.json({ error: 'Access denied' }, { status: 403 });
        }

        const body = await request.json();
        const { userId } = body;
        if (!userId) return NextResponse.json({ error: 'userId is required' }, { status: 400 });

        const updated = await prisma.caseEscalation.update({
            where: { id },
            data: { escalatedTo: userId },
        });

        const userIds = [updated.escalatedBy, updated.escalatedTo];
        const users = await prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true, email: true, role: true } });
        const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

        let reasonData: any = {};
        try { reasonData = JSON.parse(updated.reason); } catch {}

        const statusMap: Record<string, string> = { PENDING: 'OPEN', REVIEWED: 'IN_PROGRESS', RESOLVED: 'RESOLVED' };

        return NextResponse.json({
            id: updated.id,
            type: reasonData.type || 'PATIENT_ESCALATION',
            severity: reasonData.severity || 'MEDIUM',
            status: statusMap[updated.status] || 'OPEN',
            title: reasonData.title || '',
            description: reasonData.description || '',
            createdAt: updated.escalatedAt.toISOString(),
            updatedAt: new Date().toISOString(),
            resolvedAt: updated.resolvedAt?.toISOString(),
            createdBy: { id: updated.escalatedBy, name: userMap[updated.escalatedBy]?.name || 'Unknown', email: userMap[updated.escalatedBy]?.email || '', role: userMap[updated.escalatedBy]?.role || 'HOSPITAL' },
            assignedTo: { id: updated.escalatedTo, name: userMap[updated.escalatedTo]?.name || 'Unknown', email: userMap[updated.escalatedTo]?.email || '', role: userMap[updated.escalatedTo]?.role || 'HOSPITAL' },
            relatedCaseId: updated.caseId,
            tags: reasonData.tags || [],
            priority: reasonData.priority || 3,
            notes: reasonData.notes || [],
            resolution: reasonData.resolution || undefined,
            slaStatus: 'ON_TIME',
        });
    } catch (error: any) {
        console.error('Error assigning escalation:', error);
        return NextResponse.json({ error: error.message || 'Internal server error' }, { status: error.status || 500 });
    }
}
