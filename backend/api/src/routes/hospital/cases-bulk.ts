import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, requireHospitalSession } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * PATCH /api/hospital/cases/bulk
 * Bulk update cases
 */
router.patch(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            const { caseIds, status } = req.body;

            if (!Array.isArray(caseIds) || !status) {
                return res.status(400).json({ error: 'Invalid request body' });
            }

            // Verify all cases belong to this hospital
            const assignments = await prisma.caseHospitalAssignment.findMany({
                where: {
                    caseId: { in: caseIds },
                    hospitalId,
                },
                select: { caseId: true },
            });

            const validCaseIds = assignments.map((a) => a.caseId);

            if (validCaseIds.length !== caseIds.length) {
                return res.status(403).json({
                    error: 'Some cases not found or not assigned to this hospital',
                });
            }

            // Update cases
            await prisma.case.updateMany({
                where: {
                    id: { in: validCaseIds },
                },
                data: { status },
            });

            return res.json({ success: true, updated: validCaseIds.length });
        } catch (error: any) {
            console.error('Error bulk updating cases:', error);
            return res.status(500).json({ error: 'Failed to update cases' });
        }
    }
);

/**
 * DELETE /api/hospital/cases/bulk
 * Bulk delete cases (soft delete by removing assignments)
 */
router.delete(
    '/',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            const { caseIds } = req.body;

            if (!Array.isArray(caseIds)) {
                return res.status(400).json({ error: 'Invalid request body' });
            }

            // Remove hospital assignments (soft delete)
            await prisma.caseHospitalAssignment.deleteMany({
                where: {
                    caseId: { in: caseIds },
                    hospitalId,
                },
            });

            return res.json({ success: true, deleted: caseIds.length });
        } catch (error: any) {
            console.error('Error bulk deleting cases:', error);
            return res.status(500).json({ error: 'Failed to delete cases' });
        }
    }
);

export default router;
