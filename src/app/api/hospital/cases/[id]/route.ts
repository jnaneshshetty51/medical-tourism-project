import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { deriveHospitalSla, requireHospitalSession } from '@/lib/hospital';
import { getUnifiedTimeline } from '@/lib/timeline-utils';
import { maskEmail, maskPhone, shouldRevealContactInfo } from '@/lib/privacy';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        let hospitalContext;
        try {
            hospitalContext = await requireHospitalSession(session);
        } catch (err: any) {
            return NextResponse.json({ error: err.message }, { status: err?.status || 500 });
        }

        const { hospitalId } = hospitalContext;
        const { id: caseId } = await params;

        const caseRecord = await prisma.case.findFirst({
            where: {
                id: caseId,
                OR: [
                    { quotes: { some: { hospitalId } } },
                    { hospitalAssignments: { some: { hospitalId } } },
                ],
            },
            include: {
                patient: {
                    select: {
                        name: true,
                        email: true,
                        phone: true,
                        country: true,
                        city: true,
                    },
                },
                quotes: {
                    where: { hospitalId },
                    orderBy: { updatedAt: 'desc' },
                },
                history: {
                    orderBy: { createdAt: 'desc' },
                },
                files: {
                    where: { visibleToHospital: true },
                    orderBy: { createdAt: 'desc' },
                },
                hospitalAssignments: {
                    where: { hospitalId },
                    include: {
                        hospital: { select: { name: true } }
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
                payments: {
                    orderBy: { createdAt: 'desc' },
                },
                messages: {
                    orderBy: { createdAt: 'asc' },
                    include: {
                        sender: {
                            select: { name: true, role: true, email: true },
                        },
                    },
                },
                review: true,
            },
        });

        if (!caseRecord) {
            return NextResponse.json({ error: 'Case not found' }, { status: 404 });
        }

        const assignment = caseRecord.hospitalAssignments[0];
        const sla = deriveHospitalSla({
            hospitalResponseDueAt: assignment?.dueDate || caseRecord.hospitalResponseDueAt,
            createdAt: assignment?.createdAt || caseRecord.createdAt,
        });
        const medicalInfo = safeParse(caseRecord.medicalInfo);
        const diagnostics = extractDiagnostics(caseRecord.preTreatmentChecklist);

        const shouldReveal = shouldRevealContactInfo(caseRecord.status);

        return NextResponse.json({
            case: {
                id: caseRecord.id,
                status: caseRecord.status,
                treatmentType: caseRecord.treatmentType,
                destinationCity: caseRecord.destinationCity,
                patientNarrative: medicalInfo?.description || medicalInfo?.narrative || '',
                requiredDiagnostics: diagnostics,
                adminNotes: caseRecord.internalNotes,
                assignmentSla: sla,
                assignment: assignment
                    ? {
                        id: assignment.id,
                        status: assignment.status,
                        instructions: assignment.instructions,
                        dueDate: assignment.dueDate,
                        createdAt: assignment.createdAt,
                    }
                    : null,
                patient: {
                    ...caseRecord.patient,
                    email: shouldReveal ? caseRecord.patient.email : maskEmail(caseRecord.patient.email),
                    phone: shouldReveal ? caseRecord.patient.phone : maskPhone(caseRecord.patient.phone),
                },
                quotes: caseRecord.quotes,
                documents: caseRecord.files,
                history: caseRecord.history,
                messages: caseRecord.messages,
                unifiedTimeline: getUnifiedTimeline(caseRecord, 'HOSPITAL'),
                review: caseRecord.review,
            },
        });
    } catch (error) {
        console.error('Error fetching hospital case detail', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

function safeParse(value: string | null) {
    if (!value) return null;
    try {
        return JSON.parse(value);
    } catch {
        return null;
    }
}

function extractDiagnostics(checklistJson: string | null) {
    const checklist = safeParse(checklistJson);
    if (!Array.isArray(checklist)) return [];
    return checklist
        .filter((item) => item?.type === 'DIAGNOSTIC' || item?.category === 'LAB')
        .map((item) => ({
            name: item?.label || item?.name,
            status: item?.status || 'PENDING',
        }));
}

