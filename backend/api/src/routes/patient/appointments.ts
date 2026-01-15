import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, logCaseHistory, sendEmail, generateVideoCallLink } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/appointments
router.get(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const filter = (req.query.filter as string) || 'upcoming';

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const now = new Date();

            const where: any = {
                case: {
                    patientId: userId,
                },
            };

            if (filter === 'upcoming') {
                where.date = { gte: now };
                where.status = { not: 'CANCELLED' };
            } else if (filter === 'past') {
                where.date = { lt: now };
            }

            const appointments = await prisma.appointment.findMany({
                where,
                include: {
                    case: {
                        select: {
                            patient: { select: { name: true } },
                            assignedTo: { select: { name: true } },
                        },
                    },
                    parentAppointment: {
                        select: {
                            id: true,
                            title: true,
                            date: true,
                        },
                    },
                    followUpAppointments: {
                        select: {
                            id: true,
                            title: true,
                            date: true,
                            status: true,
                        },
                    },
                },
                orderBy: { date: filter === 'past' ? 'desc' : 'asc' },
            });

            return res.json({ appointments });
        } catch (error) {
            console.error('Error fetching appointments:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// POST /api/patient/appointments
router.post(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { caseId, title, date, type, description, meetingLink, timeSlotId } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!caseId || !title || (!date && !timeSlotId)) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            // Verify case ownership
            const caseRecord = await prisma.case.findFirst({
                where: { id: caseId, patientId: userId },
            });

            if (!caseRecord) {
                return res.status(403).json({ error: 'Case not found or access denied' });
            }

            let appointmentDate: Date | null = null;
            let slotToBook: any = null;

            if (timeSlotId) {
                slotToBook = await prisma.availableTimeSlot.findUnique({
                    where: { id: timeSlotId },
                });

                if (!slotToBook || !slotToBook.isAvailable) {
                    return res.status(400).json({
                        error: 'Selected time slot is no longer available',
                    });
                }

                appointmentDate = new Date(slotToBook.date);
                const [hours, minutes] = slotToBook.startTime.split(':').map((value: string) => parseInt(value, 10));
                appointmentDate.setHours(hours, minutes, 0, 0);
            } else if (date) {
                appointmentDate = new Date(date);
            }

            if (!appointmentDate) {
                return res.status(400).json({ error: 'Unable to determine appointment time' });
            }

            // Auto-generate video call link for consultation/follow-up types if not provided
            let finalMeetingLink = meetingLink;
            let finalVideoCallProvider = meetingLink
                ? meetingLink.includes('meet.jit.si')
                    ? 'JITSI'
                    : meetingLink.includes('zoom.us')
                      ? 'ZOOM'
                      : meetingLink.includes('meet.google.com')
                        ? 'GOOGLE_MEET'
                        : null
                : null;

            // Auto-generate if type requires video call and no link provided
            // We'll generate with a temp ID first, then regenerate after appointment creation
            let needsVideoCallLink = (type === 'CONSULTATION' || type === 'FOLLOW_UP') && !finalMeetingLink;
            let tempVideoCallLink = finalMeetingLink;
            let tempVideoCallProvider = finalVideoCallProvider;

            if (needsVideoCallLink) {
                // Generate temporary video call link (will be regenerated with actual appointment ID)
                const tempAppointmentId = `temp-${Date.now()}`;
                const videoCall = generateVideoCallLink(tempAppointmentId, caseId);
                tempVideoCallLink = videoCall.link;
                tempVideoCallProvider = videoCall.provider;
            }

            const appointment = await prisma.appointment.create({
                data: {
                    caseId,
                    title,
                    description,
                    date: appointmentDate,
                    duration: slotToBook?.duration || 30,
                    type: type || 'CONSULTATION',
                    status: 'CONFIRMED',
                    meetingLink: tempVideoCallLink,
                    videoCallProvider: tempVideoCallProvider,
                    timeSlotId: timeSlotId || null,
                },
                include: {
                    case: {
                        select: {
                            patient: { select: { name: true, email: true } },
                        },
                    },
                },
            });

            // Regenerate video call link with actual appointment ID if needed
            if (needsVideoCallLink && appointment.id) {
                const videoCall = generateVideoCallLink(appointment.id, caseId);
                await prisma.appointment.update({
                    where: { id: appointment.id },
                    data: {
                        meetingLink: videoCall.link,
                        videoCallProvider: videoCall.provider,
                    },
                });
                // Update appointment object for response
                appointment.meetingLink = videoCall.link;
                appointment.videoCallProvider = videoCall.provider;
            }

            // Mark time slot as unavailable if used
            if (slotToBook) {
                await prisma.availableTimeSlot.update({
                    where: { id: timeSlotId },
                    data: { isAvailable: false },
                });
            }

            // Log case history
            await logCaseHistory(
                caseId,
                'APPOINTMENT_CREATED',
                `Appointment created: ${title}`,
                userId
            );

            // Emit real-time event
            const { emitAppointmentUpdate } = require('../../../../realtime/events-service');
            emitAppointmentUpdate(appointment.id, caseId, userId, {
                title,
                date: appointmentDate.toISOString(),
                status: appointment.status,
            });

            // Send email notification to patient
            if (appointment.case.patient.email) {
                await sendEmail({
                    to: appointment.case.patient.email,
                    subject: `Appointment Confirmed: ${title}`,
                    html: `
                        <p>Dear ${appointment.case.patient.name},</p>
                        <p>Your appointment has been confirmed:</p>
                        <p><strong>Title:</strong> ${title}</p>
                        <p><strong>Date:</strong> ${appointmentDate.toLocaleString()}</p>
                        <p><strong>Duration:</strong> ${appointment.duration} minutes</p>
                        ${appointment.meetingLink ? `<p><strong>Meeting Link:</strong> <a href="${appointment.meetingLink}">${appointment.meetingLink}</a></p>` : ''}
                        ${appointment.description ? `<p><strong>Description:</strong> ${appointment.description}</p>` : ''}
                        <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments">View All Appointments</a></p>
                    `,
                }).catch((err) => console.error('Error sending email:', err));
            }

            return res.status(201).json({ appointment });
        } catch (error) {
            console.error('Error creating appointment:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
