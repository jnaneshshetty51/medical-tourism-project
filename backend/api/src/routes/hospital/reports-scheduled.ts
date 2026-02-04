import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { requireHospitalSession } from '@medical-tourism-project/shared-utilities';

const router = Router();

// Mock storage for scheduled reports since model does not exist yet
// In production, this would be a DB table 'ScheduledReport'
const scheduledReportsStore: any[] = [];

/**
 * GET /api/hospital/reports/scheduled
 * List scheduled reports
 */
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

            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            // Filter by hospitalId from mock store
            const reports = scheduledReportsStore.filter(r => r.hospitalId === hospitalId);

            return res.json({ reports });
        } catch (error: any) {
            console.error('Error fetching scheduled reports:', error);
            return res.status(500).json({ error: 'Failed to fetch scheduled reports' });
        }
    }
);

/**
 * POST /api/hospital/reports/scheduled
 * Schedule a new report
 */
router.post(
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

            const { name, schedule, config } = req.body;

            const newReport = {
                id: `rep_${Date.now()}`,
                hospitalId,
                name,
                schedule, // e.g. "WEEKLY", "MONTHLY"
                config,   // JSON config of what to include
                createdAt: new Date().toISOString(),
                createdBy: userId
            };

            scheduledReportsStore.push(newReport);

            return res.status(201).json({ report: newReport });
        } catch (error: any) {
            console.error('Error creating scheduled report:', error);
            return res.status(500).json({ error: 'Failed to schedule report' });
        }
    }
);

/**
 * DELETE /api/hospital/reports/scheduled/:id
 * Delete a scheduled report
 */
router.delete(
    '/:id',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id } = req.params;

            if (!userId) return res.status(401).json({ error: 'Unauthorized' });

            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            const index = scheduledReportsStore.findIndex(r => r.id === id && r.hospitalId === hospitalId);

            if (index === -1) {
                return res.status(404).json({ error: 'Report not found' });
            }

            scheduledReportsStore.splice(index, 1);

            return res.json({ success: true });
        } catch (error: any) {
            console.error('Error deleting scheduled report:', error);
            return res.status(500).json({ error: 'Failed to delete report' });
        }
    }
);

export default router;
