import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/patient/cases/:id/comments
 * Get comments/notes for a case
 */
router.get(
    '/:id/comments',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Verify the case belongs to the logged-in patient
            const caseData = await prisma.case.findUnique({
                where: { id },
                select: { patientId: true },
            });

            if (!caseData) {
                return res.status(404).json({ error: 'Case not found' });
            }

            if (caseData.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            // Get all notes (both admin and patient notes)
            const notes = await prisma.caseNote.findMany({
                where: { caseId: id },
                orderBy: { createdAt: 'desc' },
                include: {
                    case: {
                        select: {
                            patient: {
                                select: {
                                    id: true,
                                    name: true,
                                },
                            },
                        },
                    },
                },
            });

            return res.json({ notes });
        } catch (error: any) {
            console.error('Error fetching comments:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * POST /api/patient/cases/:id/comments
 * Add a comment/question to a case
 */
router.post(
    '/:id/comments',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id } = req.params;
            const { content } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!content || !content.trim()) {
                return res.status(400).json({ error: 'Content is required' });
            }

            // Verify the case belongs to the logged-in patient
            const caseData = await prisma.case.findUnique({
                where: { id },
                select: { patientId: true },
            });

            if (!caseData) {
                return res.status(404).json({ error: 'Case not found' });
            }

            if (caseData.patientId !== userId) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            // Create note
            const note = await prisma.caseNote.create({
                data: {
                    caseId: id,
                    content: content.trim(),
                    authorId: userId,
                },
            });

            // Create history entry
            await prisma.caseHistory.create({
                data: {
                    caseId: id,
                    action: 'NOTE_ADDED',
                    details: 'Patient added a comment/question',
                    performedBy: userId,
                },
            });

            return res.status(201).json({ note });
        } catch (error: any) {
            console.error('Error adding comment:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
