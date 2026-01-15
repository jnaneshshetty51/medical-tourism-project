/**
 * Video Call API Routes for Doctors
 */

import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/doctor/video-call/:appointmentId
 * Get video call details for an appointment
 */
router.get(
    '/:appointmentId',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { appointmentId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get appointment and verify doctor assignment
            const appointment = await prisma.appointment.findFirst({
                where: {
                    id: appointmentId,
                    case: {
                        assignedToId: userId,
                    },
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

            if (!appointment) {
                return res.status(404).json({ error: 'Appointment not found' });
            }

            // Generate room ID
            const roomId = `room-${appointmentId}`;

            // Get signaling server URL
            const signalingServerUrl =
                process.env.SIGNALING_SERVER_URL || 'http://localhost:3002';

            res.json({
                appointmentId: appointment.id,
                roomId,
                signalingServerUrl,
                appointment,
            });
        } catch (error) {
            console.error('Error fetching video call details:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * POST /api/doctor/video-call/:appointmentId/end
 * End a video call
 */
router.post(
    '/:appointmentId/end',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { appointmentId } = req.params;
            const { notes } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Verify appointment assignment
            const appointment = await prisma.appointment.findFirst({
                where: {
                    id: appointmentId,
                    case: {
                        assignedToId: userId,
                    },
                },
            });

            if (!appointment) {
                return res.status(404).json({ error: 'Appointment not found' });
            }

            // Update appointment status and notes
            await prisma.appointment.update({
                where: { id: appointmentId },
                data: {
                    status: 'COMPLETED',
                    postAppointmentNotes: notes || undefined,
                },
            });

            res.json({ success: true, message: 'Call ended successfully' });
        } catch (error) {
            console.error('Error ending video call:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
