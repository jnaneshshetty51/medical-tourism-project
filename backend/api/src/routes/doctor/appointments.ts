import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/doctor/appointments
router.get(
    '/',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const status = req.query.status as string | undefined;
            const startDate = req.query.startDate as string | undefined;
            const endDate = req.query.endDate as string | undefined;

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

            // Get all case assignments for this doctor
            const assignments = await prisma.caseAssignment.findMany({
                where: { doctorId: doctor.id },
                select: { caseId: true },
            });

            const caseIds = assignments.map((a) => a.caseId);

            if (caseIds.length === 0) {
                return res.json({ appointments: [] });
            }

            const where: any = {
                caseId: { in: caseIds },
            };

            if (status && status !== 'all') {
                where.status = status;
            }

            if (startDate || endDate) {
                where.date = {};
                if (startDate) where.date.gte = new Date(startDate);
                if (endDate) where.date.lte = new Date(endDate);
            }

            const appointments = await prisma.appointment.findMany({
                where,
                include: {
                    case: {
                        select: {
                            id: true,
                            treatmentType: true,
                            referenceNumber: true,
                            patient: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
                        },
                    },
                },
                orderBy: { date: 'desc' },
            });

            return res.json({ appointments });
        } catch (error) {
            console.error('Error fetching doctor appointments:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// GET /api/doctor/appointments/:id
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Find the doctor record
            const doctor = await prisma.doctor.findFirst({
                where: { userId },
            });

            if (!doctor) {
                return res.status(404).json({ error: 'Doctor profile not found' });
            }

            // Get appointment
            const appointment = await prisma.appointment.findUnique({
                where: { id },
                include: {
                    case: {
                        select: {
                            id: true,
                            treatmentType: true,
                            referenceNumber: true,
                            patient: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
                        },
                    },
                },
            });

            if (!appointment) {
                return res.status(404).json({ error: 'Appointment not found' });
            }

            // Verify doctor has access to this appointment's case
            const assignment = await prisma.caseAssignment.findFirst({
                where: {
                    caseId: appointment.caseId,
                    doctorId: doctor.id,
                },
            });

            if (!assignment) {
                return res.status(403).json({ error: 'Access denied' });
            }

            return res.json({ appointment });
        } catch (error) {
            console.error('Error fetching appointment:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
