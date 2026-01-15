import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, logCaseHistory, createNotification, sendEmail } from '@medical-tourism-project/shared-utilities';

const router = Router();

// POST /api/patient/appointments/:id/cancel
router.post(
    '/:id/cancel',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id } = req.params;
            const { reason } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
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

            if (appointment.status === 'CANCELLED') {
                return res.status(400).json({
                    error: 'Appointment is already cancelled',
                });
            }

            // Free up time slot
            if (appointment.timeSlotId) {
                await prisma.availableTimeSlot.update({
                    where: { id: appointment.timeSlotId },
                    data: { isAvailable: true },
                });
            }

            // Cancel appointment
            const cancelledAppointment = await prisma.appointment.update({
                where: { id },
                data: {
                    status: 'CANCELLED',
                    cancelledAt: new Date(),
                    cancellationReason: reason || null,
                    cancelledBy: userId,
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
                            assignedTo: {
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

            // Log history
            await logCaseHistory(
                appointment.caseId,
                'APPOINTMENT_CANCELLED',
                `Appointment cancelled${reason ? `. Reason: ${reason}` : ''}`,
                userId
            );

            // Notify assigned admin
            if (cancelledAppointment.case.assignedTo) {
                await createNotification({
                    userId: cancelledAppointment.case.assignedTo.id,
                    type: 'APPOINTMENT',
                    title: 'Appointment Cancelled',
                    message: `Patient ${cancelledAppointment.case.patient.name} has cancelled an appointment${reason ? `: ${reason}` : ''}`,
                    link: `/admin/cases/${appointment.caseId}`,
                    priority: 'NORMAL',
                    category: 'APPOINTMENT_UPDATE',
                    metadata: {
                        appointmentId: id,
                        caseId: appointment.caseId,
                        reason,
                    },
                }).catch((err) => console.error('Error creating notification:', err));

                // Send email to admin
                if (cancelledAppointment.case.assignedTo.email) {
                    await sendEmail({
                        to: cancelledAppointment.case.assignedTo.email,
                        subject: 'Appointment Cancelled',
                        html: `
                            <p>Patient ${cancelledAppointment.case.patient.name} has cancelled an appointment:</p>
                            ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
                            <p><strong>Case:</strong> ${appointment.caseId}</p>
                            <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/admin/cases/${appointment.caseId}">View Case</a></p>
                        `,
                    }).catch((err) => console.error('Error sending email:', err));
                }
            }

            return res.json({ appointment: cancelledAppointment });
        } catch (error) {
            console.error('Error cancelling appointment:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
