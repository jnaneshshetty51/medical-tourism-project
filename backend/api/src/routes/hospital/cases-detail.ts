import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import {
    prisma,
    requireHospitalSession,
    ensureCaseAccess,
    deriveHospitalSla,
    getUnifiedTimeline,
    maskEmail,
    maskPhone,
    shouldRevealContactInfo,
} from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/cases/:id
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get hospital context
            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            // Ensure hospital has access to this case
            await ensureCaseAccess(caseId, hospitalId);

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
                            hospital: { select: { name: true } },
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
                return res.status(404).json({ error: 'Case not found' });
            }

            const assignment = caseRecord.hospitalAssignments[0];
            const sla = deriveHospitalSla({
                hospitalResponseDueAt: assignment?.dueDate || caseRecord.hospitalResponseDueAt,
                createdAt: assignment?.createdAt || caseRecord.createdAt,
            });

            const medicalInfo = safeParse(caseRecord.medicalInfo);
            const diagnostics = extractDiagnostics(caseRecord.preTreatmentChecklist);
            const shouldReveal = shouldRevealContactInfo(caseRecord.status);

            return res.json({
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
                        email: shouldReveal
                            ? caseRecord.patient.email
                            : maskEmail(caseRecord.patient.email),
                        phone: shouldReveal
                            ? caseRecord.patient.phone
                            : maskPhone(caseRecord.patient.phone),
                    },
                    quotes: caseRecord.quotes,
                    documents: caseRecord.files,
                    history: caseRecord.history,
                    messages: caseRecord.messages,
                    unifiedTimeline: getUnifiedTimeline(caseRecord, 'HOSPITAL'),
                    review: caseRecord.review,
                },
            });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error fetching hospital case detail', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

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

export default router;
