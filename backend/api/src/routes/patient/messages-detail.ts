import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/messages/:id
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: messageId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const message = await prisma.message.findUnique({
                where: { id: messageId },
                include: {
                    sender: { select: { name: true, role: true, email: true } },
                    parent: {
                        include: {
                            sender: { select: { name: true, role: true } },
                        },
                    },
                    replies: {
                        include: {
                            sender: { select: { name: true, role: true } },
                        },
                        orderBy: { createdAt: 'asc' },
                    },
                },
            });

            if (!message) {
                return res.status(404).json({ error: 'Message not found' });
            }

            // Verify access
            const caseRecord = await prisma.case.findUnique({
                where: { id: message.caseId },
                select: { patientId: true, assignedToId: true },
            });

            if (!caseRecord || caseRecord.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            return res.json({ message });
        } catch (error) {
            console.error('Error fetching message:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// PUT /api/patient/messages/:id
router.put(
    '/:id',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: messageId } = req.params;
            const { isRead } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const message = await prisma.message.findUnique({
                where: { id: messageId },
                select: { caseId: true },
            });

            if (!message) {
                return res.status(404).json({ error: 'Message not found' });
            }

            // Verify access
            const caseRecord = await prisma.case.findUnique({
                where: { id: message.caseId },
                select: { patientId: true, assignedToId: true },
            });

            if (!caseRecord || caseRecord.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            // Update read status
            const updatedMessage = await prisma.message.update({
                where: { id: messageId },
                data: {
                    isRead: isRead,
                },
                include: {
                    sender: { select: { name: true, role: true } },
                },
            });

            return res.json({ message: updatedMessage });
        } catch (error) {
            console.error('Error updating message:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
