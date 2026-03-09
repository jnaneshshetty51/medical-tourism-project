import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';

/**
 * POST /api/hospital/escalations/[id]/resolve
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
        const { outcome, notes: resolutionNotes } = body;

        const resolver = await prisma.user.findUnique({
            where: { id: session!.user!.id },
            select: { id: true, name: true },
        });

        let reasonData: any = {};
        try { reasonData = JSON.parse(esc.reason); } catch {}

        reasonData.resolution = {
            outcome: outcome || 'Resolved',
            notes: resolutionNotes || '',
            resolvedBy: { id: session!.user!.id, name: resolver?.name || 'Unknown' },
            resolvedAt: new Date().toISOString(),
        };

        const updated = await prisma.caseEscalation.update({
            where: { id },
            data: {
                status: 'RESOLVED',
                resolvedAt: new Date(),
                reason: JSON.stringify(reasonData),
            },
        });

        const userIds = [updated.escalatedBy, updated.escalatedTo];
        const users = await prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true, email: true, role: true } });
        const userMap = Object.fromEntries(users.map((u) => [u.id, u]));
        const creator = userMap[updated.escalatedBy];
        const assignee = userMap[updated.escalatedTo];

        return NextResponse.json({
            id: updated.id,
            type: reasonData.type || 'PATIENT_ESCALATION',
            severity: reasonData.severity || 'MEDIUM',
            status: 'RESOLVED',
            title: reasonData.title || '',
            description: reasonData.description || '',
            createdAt: updated.escalatedAt.toISOString(),
            updatedAt: updated.resolvedAt!.toISOString(),
            resolvedAt: updated.resolvedAt!.toISOString(),
            createdBy: { id: updated.escalatedBy, name: creator?.name || 'Unknown', email: creator?.email || '', role: creator?.role || 'HOSPITAL' },
            assignedTo: assignee ? { id: updated.escalatedTo, name: assignee.name || 'Unknown', email: assignee.email || '', role: assignee.role || 'HOSPITAL' } : undefined,
            relatedCaseId: updated.caseId,
            tags: reasonData.tags || [],
            priority: reasonData.priority || 3,
            notes: reasonData.notes || [],
            resolution: reasonData.resolution,
            slaStatus: 'ON_TIME',
        });
    } catch (error: any) {
        console.error('Error resolving escalation:', error);
        return NextResponse.json({ error: error.message || 'Internal server error' }, { status: error.status || 500 });
    }
}
