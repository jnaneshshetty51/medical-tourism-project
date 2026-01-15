import { addHours, differenceInHours } from 'date-fns';
import { Session } from 'next-auth';
import { prisma } from '@medical-tourism-project/shared-utilities';

export interface HospitalContext {
    membership: Awaited<ReturnType<typeof prisma.hospitalUser.findUnique>>;
    hospitalId: string;
}

export async function requireHospitalSession(session: Session | null | undefined) {
    if (!session?.user?.id || session.user.role !== 'HOSPITAL') {
        throw Object.assign(new Error('Unauthorized'), { status: 401 });
    }

    const membership = await prisma.hospitalUser.findUnique({
        where: { userId: session.user.id },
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

export function deriveHospitalSla(
    caseRecord: { hospitalResponseDueAt: Date | null; createdAt: Date },
    windowHours: number = 72
) {
    const dueAt = caseRecord.hospitalResponseDueAt || addHours(caseRecord.createdAt, windowHours);
    const remainingHours = differenceInHours(dueAt, new Date());
    let status: 'GREEN' | 'AMBER' | 'RED' = 'GREEN';

    if (remainingHours <= 0) {
        status = 'RED';
    } else if (remainingHours <= 24) {
        status = 'AMBER';
    }

    return { dueAt, remainingHours, status };
}

