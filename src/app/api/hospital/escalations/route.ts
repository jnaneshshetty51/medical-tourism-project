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
    try {
        return JSON.parse(reason);
    } catch {
        return { type: 'PATIENT_ESCALATION', severity: 'MEDIUM', title: reason, description: reason, tags: [], priority: 3, notes: [], resolution: null };
    }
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
        createdBy: {
            id: esc.escalatedBy,
            name: creatorUser?.name || 'Unknown',
            email: creatorUser?.email || '',
            role: creatorUser?.role || 'HOSPITAL',
        },
        assignedTo: esc.escalatedTo !== esc.escalatedBy ? {
            id: esc.escalatedTo,
            name: assignedUser?.name || 'Unknown',
            email: assignedUser?.email || '',
            role: assignedUser?.role || 'HOSPITAL',
        } : undefined,
        relatedCaseId: esc.caseId,
        tags: data.tags || [],
        priority: data.priority || 3,
        notes: data.notes || [],
        resolution: data.resolution || undefined,
        slaStatus: 'ON_TIME' as const,
    };
}

/**
 * GET /api/hospital/escalations
 * Returns all escalations for cases accessible to this hospital
 */
export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const severity = searchParams.get('severity');
        const type = searchParams.get('type');

        // Get cases accessible to this hospital
        const [assignments, quotes] = await Promise.all([
            prisma.caseHospitalAssignment.findMany({
                where: { hospitalId },
                select: { caseId: true },
            }),
            prisma.quote.findMany({
                where: { hospitalId },
                select: { caseId: true },
            }),
        ]);

        const caseIds = [...new Set([
            ...assignments.map((a) => a.caseId),
            ...quotes.map((q) => q.caseId).filter(Boolean) as string[],
        ])];

        if (caseIds.length === 0) {
            return NextResponse.json({ escalations: [], total: 0, unread: 0 });
        }

        // Build prisma status filter
        const prismaStatusFilter = status ? toPrismaStatus(status) : undefined;

        const escalations = await prisma.caseEscalation.findMany({
            where: {
                caseId: { in: caseIds },
                ...(prismaStatusFilter ? { status: prismaStatusFilter } : {}),
            },
            orderBy: { escalatedAt: 'desc' },
        });

        // Collect unique user IDs
        const userIds = [...new Set([
            ...escalations.map((e) => e.escalatedBy),
            ...escalations.map((e) => e.escalatedTo),
        ])];

        const users = await prisma.user.findMany({
            where: { id: { in: userIds } },
            select: { id: true, name: true, email: true, role: true },
        });
        const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

        let mapped = escalations.map((esc) =>
            mapEscalation(esc, userMap[esc.escalatedBy], userMap[esc.escalatedTo])
        );

        // Apply in-memory filters for severity and type (stored in JSON)
        if (severity) mapped = mapped.filter((e) => e.severity === severity);
        if (type) mapped = mapped.filter((e) => e.type === type);

        const unread = escalations.filter((e) => e.status === 'PENDING').length;

        return NextResponse.json({ escalations: mapped, total: mapped.length, unread });
    } catch (error: any) {
        console.error('Error fetching escalations:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}

/**
 * POST /api/hospital/escalations
 * Create a new escalation (requires relatedCaseId)
 */
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        const { hospitalId } = await requireHospitalSession(session);

        const body = await request.json();
        const { type, severity, title, description, relatedCaseId, tags } = body;

        if (!relatedCaseId) {
            return NextResponse.json({ error: 'A related case ID is required' }, { status: 400 });
        }

        if (!type || !severity || !title) {
            return NextResponse.json({ error: 'type, severity, and title are required' }, { status: 400 });
        }

        // Verify hospital has access to this case
        const access = await prisma.caseHospitalAssignment.findFirst({
            where: { caseId: relatedCaseId, hospitalId },
        });
        if (!access) {
            const quoteAccess = await prisma.quote.findFirst({
                where: { caseId: relatedCaseId, hospitalId },
            });
            if (!quoteAccess) {
                return NextResponse.json({ error: 'Case not found or access denied' }, { status: 403 });
            }
        }

        const priorityMap: Record<string, number> = { CRITICAL: 1, HIGH: 2, MEDIUM: 3, LOW: 4 };
        const reasonData = {
            type,
            severity,
            title,
            description: description || '',
            tags: tags || [],
            priority: priorityMap[severity] || 3,
            notes: [],
            resolution: null,
        };

        const escalation = await prisma.caseEscalation.create({
            data: {
                caseId: relatedCaseId,
                reason: JSON.stringify(reasonData),
                escalatedBy: session!.user!.id,
                escalatedTo: session!.user!.id,
                status: 'PENDING',
            },
        });

        const creator = await prisma.user.findUnique({
            where: { id: session!.user!.id },
            select: { id: true, name: true, email: true, role: true },
        });

        return NextResponse.json(mapEscalation(escalation, creator, creator), { status: 201 });
    } catch (error: any) {
        console.error('Error creating escalation:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: error.status || 500 }
        );
    }
}
