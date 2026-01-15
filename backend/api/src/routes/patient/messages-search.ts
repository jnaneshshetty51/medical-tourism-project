import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/patient/messages/search?q=query&caseId=xxx
router.get(
    '/search',
    authenticate,
    requireRole(ROLES.PATIENT),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const query = req.query.q as string;
            const caseId = req.query.caseId as string;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!query || query.trim().length < 2) {
                return res.status(400).json({
                    error: 'Search query must be at least 2 characters',
                });
            }

            // Build where clause
            const where: any = {
                OR: [
                    {
                        content: {
                            contains: query,
                        },
                    },
                ],
            };

            if (caseId) {
                // Verify access to case
                const caseRecord = await prisma.case.findUnique({
                    where: { id: caseId },
                    select: { patientId: true, assignedToId: true },
                });

                if (!caseRecord || caseRecord.patientId !== userId) {
                    return res.status(403).json({ error: 'Forbidden' });
                }

                where.caseId = caseId;
            } else {
                // Search across all cases the user has access to
                const userCases = await prisma.case.findMany({
                    where: {
                        patientId: userId,
                    },
                    select: { id: true },
                });

                where.caseId = {
                    in: userCases.map((c) => c.id),
                };
            }

            const messages = await prisma.message.findMany({
                where,
                include: {
                    sender: { select: { name: true, role: true } },
                    case: {
                        select: {
                            id: true,
                            treatmentType: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                take: 50, // Limit results
            });

            return res.json({ messages, query });
        } catch (error) {
            console.error('Error searching messages:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
