import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';

/**
 * POST /api/hospital/escalations/[id]/notes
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
        const { content } = body;
        if (!content) return NextResponse.json({ error: 'content is required' }, { status: 400 });

        const noteAuthor = await prisma.user.findUnique({
            where: { id: session!.user!.id },
            select: { id: true, name: true },
        });

        let reasonData: any = {};
        try { reasonData = JSON.parse(esc.reason); } catch {}

        const noteId = crypto.randomUUID();
        const newNote = {
            id: noteId,
            content,
            createdAt: new Date().toISOString(),
            createdBy: { id: session!.user!.id, name: noteAuthor?.name || 'Unknown' },
        };

        reasonData.notes = [...(reasonData.notes || []), newNote];

        const updated = await prisma.caseEscalation.update({
            where: { id },
            data: { reason: JSON.stringify(reasonData) },
        });

        const userIds = [updated.escalatedBy, updated.escalatedTo];
        const users = await prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true, email: true, role: true } });
        const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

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
            relatedCaseId: updated.caseId,
            tags: reasonData.tags || [],
            priority: reasonData.priority || 3,
            notes: reasonData.notes || [],
            resolution: reasonData.resolution || undefined,
            slaStatus: 'ON_TIME',
        });
    } catch (error: any) {
        console.error('Error adding note to escalation:', error);
        return NextResponse.json({ error: error.message || 'Internal server error' }, { status: error.status || 500 });
    }
}
