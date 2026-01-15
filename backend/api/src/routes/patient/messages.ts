import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, createNotification } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/messages?caseId=xxx
router.get(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const caseId = req.query.caseId as string;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!caseId) {
                return res.status(400).json({ error: 'Case ID required' });
            }

            // Verify access
            const caseRecord = await prisma.case.findUnique({
                where: { id: caseId },
                select: { patientId: true, assignedToId: true },
            });

            if (!caseRecord || caseRecord.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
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
                .filter(
                    (msg) =>
                        msg.senderId !== userId &&
                        !msg.isRead
                )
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

// POST /api/patient/messages
router.post(
    '/',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const {
                caseId,
                content,
                parentId,
                attachments,
                voiceUrl,
                voiceDuration,
                videoCallLink,
                videoCallProvider,
                type = 'TEXT',
                sentViaWhatsApp = false,
                whatsappMessageId,
            } = req.body;

            // Verify access to case
            const caseRecord = await prisma.case.findUnique({
                where: { id: caseId },
                include: {
                    patient: {
                        select: { id: true, name: true, email: true },
                    },
                    assignedTo: {
                        select: { id: true, name: true, email: true },
                    },
                },
            });

            if (!caseRecord) {
                return res.status(404).json({ error: 'Case not found' });
            }

            if (caseRecord.isCommunicationPaused) {
                return res.status(403).json({
                    error:
                        'Communication is currently paused by administrator. No new messages can be sent.',
                });
            }

            // Verify patient owns the case
            if (caseRecord.patientId !== userId) {
                return res.status(403).json({
                    error:
                        'Direct unmoderated communication is restricted. All patient communication must be through an assigned administrator.',
                });
            }

            const message = await prisma.message.create({
                data: {
                    caseId,
                    senderId: userId,
                    content,
                    parentId,
                    attachments: attachments ? JSON.stringify(attachments) : null,
                    voiceUrl,
                    voiceDuration,
                    videoCallLink,
                    videoCallProvider,
                    type,
                    sentViaWhatsApp,
                    whatsappMessageId,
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

            // Notify assigned admin
            if (caseRecord.assignedTo) {
                await createNotification({
                    userId: caseRecord.assignedTo.id,
                    type: 'MESSAGE',
                    title: 'New Message from Patient',
                    message: `${caseRecord.patient.name} sent a new message in case ${caseId}`,
                    link: `/admin/cases/${caseId}`,
                    priority: 'NORMAL',
                    category: 'MESSAGE',
                    metadata: {
                        messageId: message.id,
                        caseId,
                        senderId: userId,
                    },
                }).catch((err) => console.error('Error creating notification:', err));
            }

            // Emit real-time event to admin (if assigned) and patient
            const { emitNewMessage } = require('../../../../realtime/events-service');
            if (caseRecord.assignedTo) {
                emitNewMessage(caseId, message.id, caseRecord.assignedTo.id, {
                    senderId: userId,
                    senderName: caseRecord.patient.name,
                });
            }
            // Also emit to patient for their own messages (for UI updates)
            emitNewMessage(caseId, message.id, userId, {
                senderId: userId,
                senderName: caseRecord.patient.name,
            });

            return res.status(201).json({ message });
        } catch (error) {
            console.error('Error creating message:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
