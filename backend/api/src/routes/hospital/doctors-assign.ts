import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import {
    prisma,
    requireHospitalSession,
} from '@medical-tourism-project/shared-utilities';
import { validateDoctorForCase } from '@medical-tourism-project/shared-validation';

const router = Router();

/**
 * POST /api/hospital/doctors/:id/assign
 * Assign doctor to case
 */
router.post(
    '/:id/assign',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id } = req.params;
            const { caseId, role, notes } = req.body;

            if (!caseId) {
                return res.status(400).json({ error: 'Case ID is required' });
            }

            // Check if assignment already exists
            const existing = await prisma.caseAssignment.findUnique({
                where: {
                    caseId_doctorId_role: {
                        caseId,
                        doctorId: id,
                        role: role || 'PRIMARY',
                    },
                },
            });

            if (existing) {
                return res.status(400).json({
                    error: 'Doctor already assigned to this case',
                });
            }

            // Check if doctor is verified
            const doctor = await prisma.doctor.findUnique({
                where: { id },
                select: {
                    id: true,
                    name: true,
                    isVerified: true,
                    verificationStatus: true,
                    hospitalId: true,
                },
            });

            if (!doctor) {
                return res.status(404).json({ error: 'Doctor not found' });
            }

            // Verify doctor belongs to hospital
            const hospitalContext = await requireHospitalSession(userId);
            if (doctor.hospitalId !== hospitalContext.hospitalId) {
                return res.status(403).json({ error: 'Doctor does not belong to your hospital' });
            }

            if (!doctor.isVerified || doctor.verificationStatus !== 'VERIFIED') {
                return res.status(403).json({
                    error: 'Doctor must be verified before assignment',
                    code: 'DOCTOR_NOT_VERIFIED',
                    verificationStatus: doctor.verificationStatus,
                });
            }

            // Perform logic-based validation
            const validation = await validateDoctorForCase(id, caseId);
            if (!validation.isValid) {
                return res.status(400).json({
                    error: validation.error,
                    code: validation.code,
                    limit: validation.limit,
                    current: validation.current,
                });
            }

            const assignment = await prisma.caseAssignment.create({
                data: {
                    caseId,
                    doctorId: id,
                    role: role || 'PRIMARY',
                    assignedBy: userId,
                    notes,
                },
                include: {
                    doctor: true,
                    case: {
                        include: {
                            patient: true,
                        },
                    },
                },
            });

            // Create notification for doctor if they have portal access
            if (assignment.doctor.userId) {
                await prisma.notification.create({
                    data: {
                        userId: assignment.doctor.userId,
                        type: 'CASE_ASSIGNMENT',
                        title: '👨‍⚕️ New Case Assigned',
                        message: `You have been assigned to case: ${assignment.case.patient.name}`,
                        link: `/hospital/cases/${caseId}`,
                        priority: 'HIGH',
                        category: 'CASE',
                    },
                });
            }

            return res.status(201).json({ assignment });
        } catch (error: any) {
            console.error('Error assigning doctor:', error);
            return res.status(500).json({ error: 'Failed to assign doctor' });
        }
    }
);

export default router;
