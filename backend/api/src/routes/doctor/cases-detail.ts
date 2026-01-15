import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import {
    prisma,
    getUnifiedTimeline,
    maskEmail,
    maskPhone,
    shouldRevealContactInfo,
    logCaseHistory,
    sanitizeCaseForDoctor,
} from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/doctor/cases/:id
 * Get case details for the authenticated doctor
 */
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Find the doctor record associated with this user
            const doctor = await prisma.doctor.findFirst({
                where: { userId },
            });

            if (!doctor) {
                return res.status(404).json({ error: 'Doctor profile not found' });
            }

            // Verify doctor is assigned to this case
            const assignment = await prisma.caseAssignment.findFirst({
                where: { caseId, doctorId: doctor.id },
                include: {
                    case: {
                        include: {
                            patient: {
                                select: {
                                    name: true,
                                    email: true,
                                    phone: true,
                                    country: true,
                                    image: true,
                                },
                            },
                            files: {
                                where: { visibleToHospital: true },
                                orderBy: { createdAt: 'desc' },
                            },
                            messages: {
                                orderBy: { createdAt: 'desc' },
                                take: 20,
                                include: {
                                    sender: {
                                        select: { name: true, role: true },
                                    },
                                },
                            },
                            history: {
                                orderBy: { createdAt: 'desc' },
                                take: 50,
                            },
                        },
                    },
                },
            });

            if (!assignment) {
                return res.status(403).json({
                    error: 'Access denied or assignment not found',
                });
            }

            // Fetch payments ONLY to check consultation payment status (not amount/details)
            const payments = await prisma.payment.findMany({
                where: {
                    caseId,
                    status: 'SUCCESS',
                    type: { in: ['service_fee', 'booking_advance'] },
                },
                select: {
                    id: true,
                    status: true,
                },
            });

            const isConsultationPaid = payments.length > 0;

            // Fetch hospital assignment for moderation status (only status, not pricing)
            const hospitalAssignment = await prisma.caseHospitalAssignment.findFirst({
                where: { caseId, hospitalId: doctor.hospitalId },
                select: {
                    status: true,
                    medicalOpinion: true,
                    treatmentPlan: true,
                },
            });

            const shouldReveal = shouldRevealContactInfo(assignment.case.status, isConsultationPaid);

            // Build case data with only clinical information
            const caseData = {
                ...assignment.case,
                medicalInfo: assignment.case.medicalInfo
                    ? JSON.parse(assignment.case.medicalInfo)
                    : null,
                documents: assignment.case.documents
                    ? JSON.parse(assignment.case.documents)
                    : [],
                patient: {
                    ...assignment.case.patient,
                    email: shouldReveal
                        ? assignment.case.patient.email
                        : maskEmail(assignment.case.patient.email),
                    phone: shouldReveal
                        ? assignment.case.patient.phone
                        : maskPhone(assignment.case.patient.phone),
                },
                isConsultationPaid,
                hospitalAssignmentStatus: hospitalAssignment?.status || 'PENDING',
                hospitalMedicalInfo: {
                    opinion: hospitalAssignment?.medicalOpinion || null,
                    plan: hospitalAssignment?.treatmentPlan || null,
                },
                assignment: {
                    role: assignment.role,
                    status: assignment.status,
                    notes: assignment.notes,
                    assignedAt: assignment.assignedAt,
                },
                unifiedTimeline: getUnifiedTimeline(assignment.case, 'DOCTOR'),
            };

            // Sanitize to ensure no commercial data leaks through
            const sanitized = sanitizeCaseForDoctor(caseData, isConsultationPaid);

            return res.json({ case: sanitized });
        } catch (error: any) {
            console.error('Error fetching doctor case detail:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * POST /api/doctor/cases/:id
 * Submit medical opinion and treatment plan
 */
router.post(
    '/:id',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;
            const { medicalOpinion, treatmentPlan } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Find the doctor record associated with this user
            const doctor = await prisma.doctor.findFirst({
                where: { userId },
                include: { hospital: true },
            });

            if (!doctor) {
                return res.status(404).json({ error: 'Doctor profile not found' });
            }

            // Verify doctor is assigned to this case
            const assignment = await prisma.caseAssignment.findFirst({
                where: { caseId, doctorId: doctor.id },
            });

            if (!assignment) {
                return res.status(403).json({
                    error: 'Access denied or assignment not found',
                });
            }

            // Update the Hospital Assignment with the doctor's input
            const hospitalAssignment = await prisma.caseHospitalAssignment.findFirst({
                where: { caseId, hospitalId: doctor.hospitalId },
            });

            if (!hospitalAssignment) {
                return res.status(404).json({ error: 'Hospital assignment not found' });
            }

            const updatedHospitalAssignment = await prisma.caseHospitalAssignment.update({
                where: { id: hospitalAssignment.id },
                data: {
                    medicalOpinion: medicalOpinion || null,
                    treatmentPlan: treatmentPlan || null,
                    status: 'SUBMITTED',
                } as any,
            });

            await logCaseHistory(
                caseId,
                'DOCTOR_OPINION_SUBMITTED',
                `Dr. ${doctor.name} submitted a medical opinion and treatment plan`,
                userId
            );

            // Send notifications to patient and admin
            try {
                const caseData = await prisma.case.findUnique({
                    where: { id: caseId },
                    select: {
                        patient: { select: { id: true } },
                        assignedTo: { select: { id: true } },
                    },
                });

                if (caseData?.patient?.id) {
                    // Create notifications manually since notifyDoctorOpinionSubmitted doesn't exist
                    await prisma.notification.createMany({
                        data: [
                            {
                                userId: caseData.patient.id,
                                type: 'CASE',
                                title: 'Medical Opinion Submitted',
                                message: `Dr. ${doctor.name || 'Doctor'} has submitted a medical opinion for your case`,
                                metadata: JSON.stringify({ caseId, doctorId: doctor.id }),
                            },
                            ...(caseData.assignedTo?.id ? [{
                                userId: caseData.assignedTo.id,
                                type: 'CASE',
                                title: 'Doctor Opinion Submitted',
                                message: `Dr. ${doctor.name || 'Doctor'} has submitted a medical opinion for case ${caseId}`,
                                metadata: JSON.stringify({ caseId, doctorId: doctor.id }),
                            }] : []),
                        ],
                    });
                }
            } catch (notifError) {
                console.error('Error sending notifications:', notifError);
            }

            return res.json({
                success: true,
                assignment: updatedHospitalAssignment,
            });
        } catch (error: any) {
            console.error('Error submitting doctor opinion:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
