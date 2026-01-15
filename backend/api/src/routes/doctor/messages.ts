import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, createNotification } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/doctor/messages
 * Get all conversations for the doctor
 */
router.get(
    '/',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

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

            // Get all case assignments for this doctor
            const assignments = await prisma.caseAssignment.findMany({
                where: { doctorId: doctor.id },
                include: {
                    case: {
                        include: {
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
                orderBy: { assignedAt: 'desc' },
            });

            // Get conversations with last message and unread count
            const conversations = await Promise.all(
                assignments.map(async (assignment) => {
                    const caseId = assignment.caseId;

                    // Get last message
                    const lastMessage = await prisma.message.findFirst({
                        where: { caseId },
                        include: {
                            sender: {
                                select: {
                                    id: true,
                                    name: true,
                                    role: true,
                                    email: true,
                                },
                            },
                        },
                        orderBy: { createdAt: 'desc' },
                    });

                    // Count unread messages (messages not sent by doctor)
                    const unreadCount = await prisma.message.count({
                        where: {
                            caseId,
                            senderId: { not: userId },
                            isRead: false,
                        },
                    });

                    return {
                        id: caseId,
                        caseId,
                        participantId: assignment.case.patient?.id || '',
                        participantName: assignment.case.patient?.name || 'Unknown',
                        participantRole: 'PATIENT',
                        lastMessage: lastMessage
                            ? {
                                  id: lastMessage.id,
                                  content: lastMessage.content,
                                  type: lastMessage.type,
                                  createdAt: lastMessage.createdAt,
                                  sender: lastMessage.sender,
                              }
                            : undefined,
                        unreadCount,
                        case: {
                            id: assignment.case.id,
                            treatmentType: assignment.case.treatmentType,
                            referenceNumber: assignment.case.referenceNumber,
                        },
                        updatedAt: lastMessage?.createdAt || assignment.assignedAt,
                    };
                })
            );

            return res.json({ conversations });
        } catch (error) {
            console.error('Error fetching conversations:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * GET /api/doctor/messages/:caseId
 * Get messages for a specific case
 */
router.get(
    '/:caseId',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { caseId } = req.params;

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

            // Verify doctor has access to this case
            const assignment = await prisma.caseAssignment.findFirst({
                where: {
                    caseId,
                    doctorId: doctor.id,
                },
            });

            if (!assignment) {
                return res.status(403).json({ error: 'Forbidden - Case not assigned to you' });
            }

            const messages = await prisma.message.findMany({
                where: { caseId },
                include: {
                    sender: {
                        select: {
                            id: true,
                            name: true,
                            role: true,
                            email: true,
                        },
                    },
                    parent: {
                        select: {
                            id: true,
                            content: true,
                        },
                    },
                },
                orderBy: { createdAt: 'asc' },
            });

            // Mark messages as read for the current user (except their own messages)
            const unreadMessageIds = messages
                .filter((msg) => msg.senderId !== userId && !msg.isRead)
                .map((msg) => msg.id);

            if (unreadMessageIds.length > 0) {
                await prisma.message.updateMany({
                    where: {
                        id: { in: unreadMessageIds },
                    },
                    data: {
                        isRead: true,
                    },
                });
            }

            return res.json({ messages });
        } catch (error) {
            console.error('Error fetching messages:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * POST /api/doctor/messages
 * Send a message
 */
router.post(
    '/',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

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

            const {
                caseId,
                content,
                parentId,
                attachments,
                voiceUrl,
                voiceDuration,
                type = 'TEXT',
            } = req.body;

            // Verify access to case
            const assignment = await prisma.caseAssignment.findFirst({
                where: {
                    caseId,
                    doctorId: doctor.id,
                },
                include: {
                    case: {
                        include: {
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

            if (!assignment) {
                return res.status(403).json({ error: 'Forbidden - Case not assigned to you' });
            }

            if (assignment.case.isCommunicationPaused) {
                return res.status(403).json({
                    error:
                        'Communication is currently paused by administrator. No new messages can be sent.',
                });
            }

            const message = await prisma.message.create({
                data: {
                    caseId,
                    senderId: userId,
                    content: content || (type === 'VOICE' ? 'Voice message' : ''),
                    parentId,
                    attachments: attachments ? JSON.stringify(attachments) : null,
                    voiceUrl,
                    voiceDuration,
                    type,
                    isRead: true, // Sender has read their own message
                },
                include: {
                    sender: {
                        select: {
                            id: true,
                            name: true,
                            role: true,
                            email: true,
                        },
                    },
                },
            });

            // Notify patient
            if (assignment.case.patient) {
                await createNotification({
                    userId: assignment.case.patient.id,
                    type: 'MESSAGE',
                    title: 'New Message from Doctor',
                    message: `Dr. ${req.user?.name || 'Doctor'} sent a new message in your case`,
                    link: `/patient/cases/${caseId}`,
                    priority: 'NORMAL',
                    category: 'MESSAGE',
                    metadata: {
                        messageId: message.id,
                        caseId,
                        senderId: userId,
                    },
                }).catch((err) => console.error('Error creating notification:', err));
            }

            // Emit real-time event
            try {
                const { emitNewMessage } = require('../../../../realtime/events-service');
                if (assignment.case.patient) {
                    emitNewMessage(caseId, message.id, assignment.case.patient.id, {
                        senderId: userId,
                        senderName: req.user?.name || 'Doctor',
                    });
                }
                // Also emit to doctor for their own messages (for UI updates)
                emitNewMessage(caseId, message.id, userId, {
                    senderId: userId,
                    senderName: req.user?.name || 'Doctor',
                });
            } catch (err) {
                console.warn('Could not emit real-time event:', err);
            }

            return res.status(201).json({ message });
        } catch (error) {
            console.error('Error creating message:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * POST /api/doctor/messages/:caseId/read
 * Mark messages as read
 */
router.post(
    '/:caseId/read',
    authenticate,
    requireRole(ROLES.DOCTOR),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { caseId } = req.params;
            const { messageIds } = req.body;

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

            // Verify access
            const assignment = await prisma.caseAssignment.findFirst({
                where: {
                    caseId,
                    doctorId: doctor.id,
                },
            });

            if (!assignment) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            // Mark messages as read
            const whereClause: any = {
                caseId,
                senderId: { not: userId }, // Don't mark own messages
                isRead: false,
            };

            if (messageIds && Array.isArray(messageIds) && messageIds.length > 0) {
                whereClause.id = { in: messageIds };
            }

            await prisma.message.updateMany({
                where: whereClause,
                data: {
                    isRead: true,
                },
            });

            return res.json({ success: true });
        } catch (error) {
            console.error('Error marking messages as read:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
