import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, requireHospitalSession, logCaseHistory, createNotification, sendEmail } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/appointments/:id
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id: appointmentId } = req.params;
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get hospital context
            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            const appointment = await prisma.appointment.findUnique({
                where: { id: appointmentId },
                include: {
                    case: {
                        include: {
                            patient: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                    phone: true,
                                },
                            },
                        },
                    },
                    timeSlot: {
                        select: {
                            id: true,
                            startTime: true,
                            endTime: true,
                        },
                    },
                },
            });

            if (!appointment) {
                return res.status(404).json({ error: 'Appointment not found' });
            }

            // Verify hospital has access to this appointment's case
            const assignment = await prisma.caseHospitalAssignment.findFirst({
                where: {
                    caseId: appointment.caseId,
                    hospitalId,
                },
            });

            if (!assignment) {
                return res.status(403).json({ error: 'Access denied' });
            }

            return res.json({ appointment });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error fetching appointment:', error);
            return res.status(500).json({ error: 'Failed to fetch appointment' });
        }
    }
);

// PATCH /api/hospital/appointments/:id/status
router.patch(
    '/:id/status',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id: appointmentId } = req.params;
            const { status } = req.body;
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!status) {
                return res.status(400).json({ error: 'Status is required' });
            }

            // Validate status
            const validStatuses = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
            if (!validStatuses.includes(status)) {
                return res.status(400).json({
                    error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
                });
            }

            // Get hospital context
            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            // Get appointment and verify access
            const appointment = await prisma.appointment.findUnique({
                where: { id: appointmentId },
                include: {
                    case: {
                        include: {
                            patient: {
                                select: {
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

            // Verify hospital has access to this appointment's case
            const assignment = await prisma.caseHospitalAssignment.findFirst({
                where: {
                    caseId: appointment.caseId,
                    hospitalId,
                },
            });

            if (!assignment) {
                return res.status(403).json({ error: 'Access denied' });
            }

            // Update appointment status
            const updatedAppointment = await prisma.appointment.update({
                where: { id: appointmentId },
                data: {
                    status,
                    ...(status === 'COMPLETED' && { completedAt: new Date() }),
                    ...(status === 'CANCELLED' && {
                        cancelledAt: new Date(),
                        cancelledBy: userId,
                    }),
                },
                include: {
                    case: {
                        include: {
                            patient: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                    phone: true,
                                },
                            },
                        },
                    },
                },
            });

            // Log case history
            await logCaseHistory(
                appointment.caseId,
                'APPOINTMENT_STATUS_UPDATED',
                `Appointment status updated to ${status} by hospital`,
                userId
            );

            // Notify patient
            if (updatedAppointment.case.patient.id) {
                await createNotification({
                    userId: updatedAppointment.case.patient.id,
                    type: 'APPOINTMENT',
                    title: `Appointment ${status}`,
                    message: `Your appointment status has been updated to ${status}`,
                    link: `/patient/appointments/${appointmentId}`,
                    priority: status === 'CANCELLED' ? 'HIGH' : 'NORMAL',
                    category: 'APPOINTMENT_UPDATE',
                    metadata: {
                        appointmentId,
                        caseId: appointment.caseId,
                        status,
                    },
                }).catch((err) => console.error('Error creating notification:', err));

                // Send email to patient
                if (updatedAppointment.case.patient.email) {
                    await sendEmail({
                        to: updatedAppointment.case.patient.email,
                        subject: `Appointment ${status}`,
                        html: `
                            <p>Dear ${updatedAppointment.case.patient.name},</p>
                            <p>Your appointment status has been updated:</p>
                            <p><strong>Status:</strong> ${status}</p>
                            <p><strong>Appointment ID:</strong> ${appointmentId}</p>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments/${appointmentId}">View Appointment</a></p>
                        `,
                    }).catch((err) => console.error('Error sending email:', err));
                }
            }

            return res.json({ appointment: updatedAppointment });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error updating appointment status:', error);
            return res.status(500).json({ error: 'Failed to update appointment status' });
        }
    }
);

export default router;
