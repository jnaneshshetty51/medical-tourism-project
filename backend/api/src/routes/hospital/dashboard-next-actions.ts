import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/dashboard/next-actions
router.get(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            // Fetch hospital assignments
            const assignments = await prisma.caseHospitalAssignment.findMany({
                where: {
                    hospitalId: hospitalUser.hospitalId,
                    status: { in: ['PENDING', 'SUBMITTED'] },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });

            // Fetch pending quotes
            const quotes = await prisma.quote.findMany({
                where: {
                    hospitalId: hospitalUser.hospitalId,
                    status: { in: ['DRAFT'] },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });

            // Simple action detection
            const actions: any[] = [];

            if (assignments.length > 0) {
                actions.push({
                    id: 'review-assignments',
                    type: 'REVIEW_ASSIGNMENTS',
                    priority: 'high',
                    title: `${assignments.length} Case Assignment${assignments.length !== 1 ? 's' : ''} Pending`,
                    description: 'Review and respond to case assignments',
                    count: assignments.length,
                    url: '/hospital/cases',
                });
            }

            if (quotes.length > 0) {
                actions.push({
                    id: 'complete-quotes',
                    type: 'COMPLETE_QUOTES',
                    priority: 'high',
                    title: `${quotes.length} Draft Quote${quotes.length !== 1 ? 's' : ''}`,
                    description: 'Complete and submit draft quotes',
                    count: quotes.length,
                    url: '/hospital/quotes',
                });
            }

            return res.json({ actions });
        } catch (error) {
            console.error('Error fetching next actions:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
