import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import {
    prisma,
    requireHospitalSession,
    ensureCaseAccess,
} from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/hospital/cases/:id/notes
 * Get case notes
 */
router.get(
    '/:id/notes',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id: caseId } = req.params;
            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            // Ensure hospital has access to this case
            await ensureCaseAccess(caseId, hospitalId);

            const notes = await prisma.caseNote.findMany({
                where: { caseId },
                orderBy: { createdAt: 'desc' },
            });

            // Fetch author information separately
            const notesWithAuthors = await Promise.all(
                notes.map(async (note) => {
                    const author = await prisma.user.findUnique({
                        where: { id: note.authorId },
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    });
                    return {
                        ...note,
                        author: author || { id: note.authorId, name: null, email: null },
                    };
                })
            );

            return res.json({ notes: notesWithAuthors });
        } catch (error: any) {
            console.error('Error fetching case notes:', error);
            return res.status(error.status || 500).json({
                error: error.message || 'Internal server error',
            });
        }
    }
);

/**
 * POST /api/hospital/cases/:id/notes
 * Create case note
 */
router.post(
    '/:id/notes',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id: caseId } = req.params;
            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            // Ensure hospital has access to this case
            await ensureCaseAccess(caseId, hospitalId);

            const { content } = req.body;

            if (!content || !content.trim()) {
                return res.status(400).json({ error: 'Content is required' });
            }

            const note = await prisma.caseNote.create({
                data: {
                    caseId,
                    content: content.trim(),
                    authorId: userId,
                },
            });

            // Fetch author information
            const author = await prisma.user.findUnique({
                where: { id: note.authorId },
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            });

            return res.status(201).json({
                note: {
                    ...note,
                    author: author || { id: note.authorId, name: null, email: null },
                },
            });
        } catch (error: any) {
            console.error('Error creating case note:', error);
            return res.status(error.status || 500).json({
                error: error.message || 'Internal server error',
            });
        }
    }
);

/**
 * PATCH /api/hospital/cases/:id/notes/:noteId
 * Update case note
 */
router.patch(
    '/:id/notes/:noteId',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id: caseId, noteId } = req.params;
            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            // Ensure hospital has access to this case
            await ensureCaseAccess(caseId, hospitalId);

            const { content } = req.body;

            if (!content || !content.trim()) {
                return res.status(400).json({ error: 'Content is required' });
            }

            // Verify note belongs to this case
            const existingNote = await prisma.caseNote.findFirst({
                where: {
                    id: noteId,
                    caseId,
                },
            });

            if (!existingNote) {
                return res.status(404).json({ error: 'Note not found' });
            }

            // Only allow author to update
            if (existingNote.authorId !== userId) {
                return res.status(403).json({
                    error: 'You can only update your own notes',
                });
            }

            const note = await prisma.caseNote.update({
                where: { id: noteId },
                data: {
                    content: content.trim(),
                },
            });

            // Fetch author information
            const author = await prisma.user.findUnique({
                where: { id: note.authorId },
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            });

            return res.json({
                note: {
                    ...note,
                    author: author || { id: note.authorId, name: null, email: null },
                },
            });
        } catch (error: any) {
            console.error('Error updating case note:', error);
            return res.status(error.status || 500).json({
                error: error.message || 'Internal server error',
            });
        }
    }
);

/**
 * DELETE /api/hospital/cases/:id/notes/:noteId
 * Delete case note
 */
router.delete(
    '/:id/notes/:noteId',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { id: caseId, noteId } = req.params;
            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            // Ensure hospital has access to this case
            await ensureCaseAccess(caseId, hospitalId);

            // Verify note belongs to this case
            const note = await prisma.caseNote.findFirst({
                where: {
                    id: noteId,
                    caseId,
                },
            });

            if (!note) {
                return res.status(404).json({ error: 'Note not found' });
            }

            // Only allow author to delete
            if (note.authorId !== userId) {
                return res.status(403).json({
                    error: 'You can only delete your own notes',
                });
            }

            await prisma.caseNote.delete({
                where: { id: noteId },
            });

            return res.json({ success: true });
        } catch (error: any) {
            console.error('Error deleting case note:', error);
            return res.status(error.status || 500).json({
                error: error.message || 'Internal server error',
            });
        }
    }
);

export default router;
