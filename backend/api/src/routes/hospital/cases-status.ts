import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, updateCaseStatus, requireHospitalSession, ensureCaseAccess } from '@medical-tourism-project/shared-utilities';

const router = Router();

// PATCH /api/hospital/cases/:id/status
router.patch(
    '/:id/status',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;
            const { status } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get hospital context
            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            // Ensure hospital has access to this case
            await ensureCaseAccess(caseId, hospitalUser.hospitalId);

            if (status !== 'COMPLETED') {
                return res.status(400).json({
                    error: 'Hospitals can only mark cases as COMPLETED through this endpoint',
                });
            }

            const caseRecord = await prisma.case.findUnique({
                where: { id: caseId },
                select: { status: true },
            });

            if (!caseRecord) {
                return res.status(404).json({ error: 'Case not found' });
            }

            if (caseRecord.status === 'CLOSED') {
                return res.status(400).json({
                    error: 'Cannot update a closed case',
                });
            }

            await updateCaseStatus(caseId, 'COMPLETED', userId);

            return res.json({ success: true, status: 'COMPLETED' });
        } catch (error: any) {
            console.error('Error updating case status by hospital:', error);
            return res.status(error.status || 500).json({
                error: error.message || 'Internal server error',
            });
        }
    }
);

export default router;
