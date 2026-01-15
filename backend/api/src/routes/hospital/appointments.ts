import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, logCaseHistory, sendEmail } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/appointments
router.get(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const status = req.query.status as string | undefined;
            const startDate = req.query.startDate as string | undefined;
            const endDate = req.query.endDate as string | undefined;
            const doctorId = req.query.doctorId as string | undefined;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get hospital ID from user
            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
                select: { hospitalId: true },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            // Get all cases assigned to this hospital
            const hospitalAssignments = await prisma.caseHospitalAssignment.findMany({
                where: { hospitalId: hospitalUser.hospitalId },
                select: { caseId: true },
            });

            const caseIds = hospitalAssignments.map((a) => a.caseId);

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
                orderBy: { date: 'asc' },
            });

            // Get statistics
            const stats = {
                total: appointments.length,
                pending: appointments.filter((a) => a.status === 'PENDING').length,
                confirmed: appointments.filter((a) => a.status === 'CONFIRMED').length,
                completed: appointments.filter((a) => a.status === 'COMPLETED').length,
                cancelled: appointments.filter((a) => a.status === 'CANCELLED').length,
            };

            return res.json({ appointments, stats });
        } catch (error) {
            console.error('Error fetching appointments:', error);
            return res.status(500).json({ error: 'Failed to fetch appointments' });
        }
    }
);

// POST /api/hospital/appointments
router.post(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const {
                caseId,
                title,
                description,
                date,
                duration,
                type,
                meetingLink,
                videoCallProvider,
                preAppointmentNotes,
            } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
                select: { hospitalId: true },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            if (!caseId || !title || !date) {
                return res.status(400).json({
                    error: 'Case ID, title, and date are required',
                });
            }

            // Verify case is assigned to this hospital
            const assignment = await prisma.caseHospitalAssignment.findFirst({
                where: {
                    caseId,
                    hospitalId: hospitalUser.hospitalId,
                },
            });

            if (!assignment) {
                return res.status(403).json({
                    error: 'Case not assigned to this hospital',
                });
            }

            const appointment = await prisma.appointment.create({
                data: {
                    caseId,
                    title,
                    description,
                    date: new Date(date),
                    duration: duration || 30,
                    type: type || 'CONSULTATION',
                    status: 'CONFIRMED',
                    meetingLink: meetingLink || null,
                    videoCallProvider: videoCallProvider || null,
                    preAppointmentNotes: preAppointmentNotes || null,
                },
                include: {
                    case: {
                        select: {
                            patient: { select: { name: true, email: true } },
                        },
                    },
                },
            });

            // Log case history
            await logCaseHistory(caseId, 'APPOINTMENT_CREATED', `Appointment created: ${title}`, userId);

            // Send email notification to patient
            if (appointment.case.patient.email) {
                await sendEmail({
                    to: appointment.case.patient.email,
                    subject: `New Appointment Scheduled: ${title}`,
                    html: `
                        <p>Dear ${appointment.case.patient.name},</p>
                        <p>A new appointment has been scheduled for you:</p>
                        <p><strong>Title:</strong> ${title}</p>
                        <p><strong>Date:</strong> ${new Date(date).toLocaleString()}</p>
                        <p><strong>Duration:</strong> ${duration || 30} minutes</p>
                        ${meetingLink ? `<p><strong>Meeting Link:</strong> <a href="${meetingLink}">${meetingLink}</a></p>` : ''}
                        ${description ? `<p><strong>Description:</strong> ${description}</p>` : ''}
                        <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/appointments">View All Appointments</a></p>
                    `,
                }).catch((err) => console.error('Error sending email:', err));
            }

            return res.status(201).json({ appointment });
        } catch (error) {
            console.error('Error creating appointment:', error);
            return res.status(500).json({ error: 'Failed to create appointment' });
        }
    }
);

export default router;
