import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, logCaseHistory, createNotification, sendEmail } from '@medical-tourism-project/shared-utilities';

const router = Router();

// POST /api/patient/appointments/:id/reschedule
router.post(
    '/:id/reschedule',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id } = req.params;
            const { date, timeSlotId, reason } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!date) {
                return res.status(400).json({ error: 'New date is required' });
            }

            // Get appointment and verify ownership
            const appointment = await prisma.appointment.findUnique({
                where: { id },
                include: {
                    case: true,
                    timeSlot: true,
                },
            });

            if (!appointment) {
                return res.status(404).json({ error: 'Appointment not found' });
            }

            if (appointment.case.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            if (appointment.status === 'CANCELLED' || appointment.status === 'COMPLETED') {
                return res.status(400).json({
                    error: 'Cannot reschedule cancelled or completed appointments',
                });
            }

            // Free up old time slot if exists
            if (appointment.timeSlotId) {
                await prisma.availableTimeSlot.update({
                    where: { id: appointment.timeSlotId },
                    data: { isAvailable: true },
                });
            }

            // Reserve new time slot if provided
            if (timeSlotId) {
                await prisma.availableTimeSlot.update({
                    where: { id: timeSlotId },
                    data: { isAvailable: false },
                });
            }

            // Update appointment
            const newDate = new Date(date);
            const updatedAppointment = await prisma.appointment.update({
                where: { id },
                data: {
                    date: newDate,
                    timeSlotId: timeSlotId || null,
                    status: 'PENDING', // Reset to pending for admin confirmation
                    confirmationSent: false,
                    reminder24hSent: false,
                    reminder1hSent: false,
                },
            });

            // Log history
            await logCaseHistory(
                appointment.caseId,
                'APPOINTMENT_RESCHEDULED',
                `Appointment rescheduled to ${newDate.toLocaleString()}${reason ? `. Reason: ${reason}` : ''}`,
                userId
            );

            // Get case details for notifications
            const caseWithDetails = await prisma.case.findUnique({
                where: { id: appointment.caseId },
                include: {
                    assignedTo: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                    patient: {
                        select: {
                            name: true,
                            email: true,
                        },
                    },
                },
            });

            // Emit real-time event
            const { emitAppointmentUpdate } = require('../../../../realtime/events-service');
            emitAppointmentUpdate(id, appointment.caseId, userId, {
                title: updatedAppointment.title,
                date: newDate.toISOString(),
                status: updatedAppointment.status,
                action: 'rescheduled',
            });

            // Notify assigned admin
            if (caseWithDetails?.assignedTo) {
                await createNotification({
                    userId: caseWithDetails.assignedTo.id,
                    type: 'APPOINTMENT',
                    title: 'Appointment Rescheduled',
                    message: `Patient ${caseWithDetails.patient.name} has rescheduled an appointment to ${newDate.toLocaleString()}`,
                    link: `/admin/cases/${appointment.caseId}`,
                    priority: 'NORMAL',
                    category: 'APPOINTMENT_UPDATE',
                    metadata: {
                        appointmentId: id,
                        caseId: appointment.caseId,
                        newDate: newDate.toISOString(),
                        reason,
                    },
                }).catch((err) => console.error('Error creating notification:', err));

                // Send email to admin
                if (caseWithDetails.assignedTo.email) {
                    await sendEmail({
                        to: caseWithDetails.assignedTo.email,
                        subject: 'Appointment Rescheduled',
                        html: `
                            <p>Patient ${caseWithDetails.patient.name} has rescheduled an appointment:</p>
                            <p><strong>New Date:</strong> ${newDate.toLocaleString()}</p>
                            ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
                            <p><strong>Case:</strong> ${appointment.caseId}</p>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/cases/${appointment.caseId}">View Case</a></p>
                        `,
                    }).catch((err) => console.error('Error sending email:', err));
                }
            }

            return res.json({ appointment: updatedAppointment });
        } catch (error) {
            console.error('Error rescheduling appointment:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
