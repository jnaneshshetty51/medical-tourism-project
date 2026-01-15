import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import {
    prisma,
    requireHospitalSession,
    ensureCaseAccess,
} from '@medical-tourism-project/shared-utilities';
import { validateDoctorForCase } from '@medical-tourism-project/shared-validation';

const router = Router();

/**
 * GET /api/hospital/cases/:id/assignments
 * Get case assignments
 */
router.get(
    '/:id/assignments',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id: caseId } = req.params;
            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            // Ensure hospital has access to this case
            await ensureCaseAccess(caseId, hospitalId);

            const assignments = await prisma.caseAssignment.findMany({
                where: { caseId },
                include: {
                    doctor: {
                        select: {
                            id: true,
                            name: true,
                            specialization: true,
                            title: true,
                        },
                    },
                },
                orderBy: { assignedAt: 'desc' },
            });

            return res.json({ assignments });
        } catch (error: any) {
            console.error('Error fetching case assignments:', error);
            return res.status(error.status || 500).json({
                error: error.message || 'Internal server error',
            });
        }
    }
);

/**
 * POST /api/hospital/cases/:id/assignments
 * Create case assignment
 */
router.post(
    '/:id/assignments',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id: caseId } = req.params;
            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            // Ensure hospital has access to this case
            await ensureCaseAccess(caseId, hospitalId);

            const { doctorId, role, notes } = req.body;

            if (!doctorId) {
                return res.status(400).json({ error: 'Doctor ID is required' });
            }

            // Verify doctor belongs to this hospital
            const doctor = await prisma.doctor.findFirst({
                where: { id: doctorId, hospitalId },
            });

            if (!doctor) {
                return res.status(404).json({ error: 'Doctor not found in your hospital' });
            }

            // Perform logic-based validation
            const validation = await validateDoctorForCase(doctorId, caseId);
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
                    doctorId,
                    role: role || 'PRIMARY',
                    notes,
                    assignedBy: userId,
                    dueDate: new Date(Date.now() + 12 * 60 * 60 * 1000), // Default 12h SLA
                },
                include: {
                    doctor: {
                        select: {
                            name: true,
                            specialization: true,
                        },
                    },
                },
            });

            return res.status(201).json({ assignment });
        } catch (error: any) {
            console.error('Error creating case assignment:', error);
            return res.status(error.status || 500).json({
                error: error.message || 'Internal server error',
            });
        }
    }
);

/**
 * DELETE /api/hospital/cases/:id/assignments/:assignmentId
 * Delete case assignment
 */
router.delete(
    '/:id/assignments/:assignmentId',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id: caseId, assignmentId } = req.params;
            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            // Ensure hospital has access to this case
            await ensureCaseAccess(caseId, hospitalId);

            // Verify assignment belongs to this case
            const assignment = await prisma.caseAssignment.findFirst({
                where: {
                    id: assignmentId,
                    caseId,
                },
                include: {
                    doctor: {
                        select: {
                            hospitalId: true,
                        },
                    },
                },
            });

            if (!assignment) {
                return res.status(404).json({ error: 'Assignment not found' });
            }

            // Verify doctor belongs to this hospital
            if (assignment.doctor.hospitalId !== hospitalId) {
                return res.status(403).json({
                    error: 'Assignment does not belong to your hospital',
                });
            }

            await prisma.caseAssignment.delete({
                where: { id: assignmentId },
            });

            return res.json({ success: true });
        } catch (error: any) {
            console.error('Error deleting case assignment:', error);
            return res.status(error.status || 500).json({
                error: error.message || 'Internal server error',
            });
        }
    }
);

export default router;
