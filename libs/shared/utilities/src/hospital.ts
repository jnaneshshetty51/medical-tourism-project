import { prisma } from './prisma';

export interface HospitalContext {
    membership: Awaited<ReturnType<typeof prisma.hospitalUser.findUnique>>;
    hospitalId: string;
}

/**
 * Require a valid hospital session and return hospital context
 * Throws error if session is invalid or user is not a hospital member
 */
export async function requireHospitalSession(userId: string): Promise<HospitalContext> {
    const membership = await prisma.hospitalUser.findUnique({
        where: { userId },
        include: { hospital: true },
    });

    if (!membership) {
        throw Object.assign(new Error('Hospital membership not found'), { status: 403 });
    }

    return {
        membership,
        hospitalId: membership.hospitalId,
    };
}

/**
 * Ensure hospital has access to a case
 * Throws error if case is not found or hospital doesn't have access
 */
export async function ensureCaseAccess(caseId: string, hospitalId: string) {
    const caseRecord = await prisma.case.findFirst({
        where: {
            id: caseId,
            OR: [
                { quotes: { some: { hospitalId } } },
                { hospitalAssignments: { some: { hospitalId } } },
            ],
        },
    });

    if (!caseRecord) {
        throw Object.assign(new Error('Case not found for hospital'), { status: 404 });
    }

    return caseRecord;
}

/**
 * Derive hospital SLA status from case record
 */
export function deriveHospitalSla(
    caseRecord: { hospitalResponseDueAt: Date | null; createdAt: Date },
    windowHours: number = 72
): {
    isOverdue: boolean;
    hoursRemaining: number | null;
    hoursElapsed: number;
    dueAt: Date | null;
} {
    const now = new Date();
    const createdAt = new Date(caseRecord.createdAt);
    const dueAt = caseRecord.hospitalResponseDueAt
        ? new Date(caseRecord.hospitalResponseDueAt)
        : null;

    const hoursElapsed = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60));

    if (!dueAt) {
        return {
            isOverdue: false,
            hoursRemaining: null,
            hoursElapsed,
            dueAt: null,
        };
    }

    const hoursRemaining = Math.floor((dueAt.getTime() - now.getTime()) / (1000 * 60 * 60));
    const isOverdue = hoursRemaining < 0;

    return {
        isOverdue,
        hoursRemaining: isOverdue ? 0 : hoursRemaining,
        hoursElapsed,
        dueAt,
    };
}
