import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, ensureCaseAccess, logCaseHistory, notifyCaseRejectionGracefully } from '@medical-tourism-project/shared-utilities';

const router = Router();

// POST /api/hospital/cases/:id/decline
router.post(
    '/:id/decline',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;
            const { reason } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalUser = await prisma.hospitalUser.findUnique({
                where: { userId },
            });

            if (!hospitalUser) {
                return res.status(404).json({ error: 'Hospital not found' });
            }

            const caseRecord = await prisma.case.findUnique({
                where: { id: caseId },
                include: { patient: true },
            });

            if (!caseRecord) {
                return res.status(404).json({ error: 'Case not found' });
            }

            await ensureCaseAccess(caseId, hospitalUser.hospitalId);

            const assignment = await prisma.caseHospitalAssignment.findFirst({
                where: {
                    caseId,
                    hospitalId: hospitalUser.hospitalId,
                    status: 'PENDING',
                },
            });

            if (!assignment) {
                return res.status(404).json({
                    error: 'No pending assignment found for this hospital',
                });
            }

            await prisma.caseHospitalAssignment.update({
                where: { id: assignment.id },
                data: {
                    status: 'REJECTED',
                    rejectionReason: reason || 'Not specified',
                },
            });

            await logCaseHistory(
                caseId,
                'HOSPITAL_DECLINED',
                `Hospital declined assignment. Reason: ${reason || 'Not specified'}`,
                userId
            );

            if (caseRecord.patient?.id) {
                await notifyCaseRejectionGracefully(caseId, caseRecord.patient.id);
            }

            return res.json({ success: true, message: 'Case declined gracefully' });
        } catch (error: any) {
            console.error('Error declining case:', error);
            return res.status(error.status || 500).json({
                error: error.message || 'Internal server error',
            });
        }
    }
);

export default router;
