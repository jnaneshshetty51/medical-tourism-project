import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { requireHospitalSession } from '@/lib/hospital';

function mapStatus(prismaStatus: string): string {
    switch (prismaStatus) {
        case 'PENDING': return 'OPEN';
        case 'REVIEWED': return 'IN_PROGRESS';
        case 'RESOLVED': return 'RESOLVED';
        default: return 'OPEN';
    }
}

function toPrismaStatus(appStatus: string): string {
    switch (appStatus) {
        case 'OPEN': return 'PENDING';
        case 'IN_PROGRESS': return 'REVIEWED';
        case 'RESOLVED': return 'RESOLVED';
        case 'CLOSED': return 'RESOLVED';
        default: return 'PENDING';
    }
}

function parseReasonJson(reason: string) {
    try { return JSON.parse(reason); } catch { return {}; }
}

function mapEscalation(esc: any, creatorUser: any, assignedUser: any) {
    const data = parseReasonJson(esc.reason);
    return {
        id: esc.id,
        type: data.type || 'PATIENT_ESCALATION',
        severity: data.severity || 'MEDIUM',
        status: mapStatus(esc.status),
        title: data.title || 'Escalation',
        description: data.description || '',
        createdAt: esc.escalatedAt.toISOString(),
        updatedAt: (esc.resolvedAt || esc.escalatedAt).toISOString(),
        resolvedAt: esc.resolvedAt?.toISOString(),
        createdBy: { id: esc.escalatedBy, name: creatorUser?.name || 'Unknown', email: creatorUser?.email || '', role: creatorUser?.role || 'HOSPITAL' },
        assignedTo: esc.escalatedTo !== esc.escalatedBy ? { id: esc.escalatedTo, name: assignedUser?.name || 'Unknown', email: assignedUser?.email || '', role: assignedUser?.role || 'HOSPITAL' } : undefined,
        relatedCaseId: esc.caseId,
        tags: data.tags || [],
        priority: data.priority || 3,
        notes: data.notes || [],
        resolution: data.resolution || undefined,
        slaStatus: 'ON_TIME' as const,
    };
}

async function verifyAccess(escalationId: string, hospitalId: string) {
    const esc = await prisma.caseEscalation.findUnique({ where: { id: escalationId } });
    if (!esc) return null;
    const access = await prisma.caseHospitalAssignment.findFirst({ where: { caseId: esc.caseId, hospitalId } });
    if (!access) {
        const quoteAccess = await prisma.quote.findFirst({ where: { caseId: esc.caseId, hospitalId } });
        if (!quoteAccess) return null;
    }
    return esc;
}

/**
 * GET /api/hospital/escalations/[id]
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id } = await params;

        const esc = await verifyAccess(id, hospitalId);
        if (!esc) return NextResponse.json({ error: 'Escalation not found' }, { status: 404 });

        const userIds = [esc.escalatedBy, esc.escalatedTo];
        const users = await prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true, email: true, role: true } });
        const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

        return NextResponse.json(mapEscalation(esc, userMap[esc.escalatedBy], userMap[esc.escalatedTo]));
    } catch (error: any) {
        console.error('Error fetching escalation:', error);
        return NextResponse.json({ error: error.message || 'Internal server error' }, { status: error.status || 500 });
    }
}

/**
 * PATCH /api/hospital/escalations/[id]
 */
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);
        const { id } = await params;

        const esc = await verifyAccess(id, hospitalId);
        if (!esc) return NextResponse.json({ error: 'Escalation not found' }, { status: 404 });

        const body = await request.json();
        const updateData: any = {};

        if (body.status) updateData.status = toPrismaStatus(body.status);
        if (body.assignedTo) updateData.escalatedTo = body.assignedTo;

        const updated = await prisma.caseEscalation.update({ where: { id }, data: updateData });

        const userIds = [updated.escalatedBy, updated.escalatedTo];
        const users = await prisma.user.findMany({ where: { id: { in: userIds } }, select: { id: true, name: true, email: true, role: true } });
        const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

        return NextResponse.json(mapEscalation(updated, userMap[updated.escalatedBy], userMap[updated.escalatedTo]));
    } catch (error: any) {
        console.error('Error updating escalation:', error);
        return NextResponse.json({ error: error.message || 'Internal server error' }, { status: error.status || 500 });
    }
}
