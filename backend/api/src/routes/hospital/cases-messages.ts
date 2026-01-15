import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, ensureCaseAccess, logCaseHistory } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/cases/:id/messages
router.get(
    '/:id/messages',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            await ensureCaseAccess(caseId, hospitalUser.hospitalId);

            const messages = await prisma.message.findMany({
                where: { caseId },
                include: {
                    sender: {
                        select: { name: true, email: true, role: true },
                    },
                },
                orderBy: { createdAt: 'asc' },
            });

            return res.json({ messages });
        } catch (error: any) {
            console.error('Error fetching hospital messages:', error);
            return res.status(error.status || 500).json({
                error: error.message || 'Internal server error',
            });
        }
    }
);

// POST /api/hospital/cases/:id/messages
router.post(
    '/:id/messages',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;
            const { content, attachments } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!content) {
                return res.status(400).json({ error: 'Message content required' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
                include: {
                    hospital: {
                        select: { name: true },
                    },
                },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            const caseRecord = await prisma.case.findUnique({
                where: { id: caseId },
            });

            if (!caseRecord) {
                return res.status(404).json({ error: 'Case not found' });
            }

            if ((caseRecord as any).isCommunicationPaused) {
                return res.status(403).json({
                    error: 'Communication is currently paused by administrator. No new messages can be sent.',
                });
            }

            await ensureCaseAccess(caseId, hospitalUser.hospitalId);

            const message = await prisma.message.create({
                data: {
                    caseId,
                    senderId: userId,
                    content,
                    attachments: attachments ? JSON.stringify(attachments) : null,
                    type: attachments ? 'FILE' : 'TEXT',
                },
                include: {
                    sender: {
                        select: { name: true, email: true, role: true },
                    },
                },
            });

            await logCaseHistory(
                caseId,
                'MESSAGE_SENT',
                `${hospitalUser.hospital.name} shared an update`,
                userId
            );

            return res.json({ message });
        } catch (error: any) {
            console.error('Error sending hospital message:', error);
            return res.status(error.status || 500).json({
                error: error.message || 'Internal server error',
            });
        }
    }
);

export default router;
