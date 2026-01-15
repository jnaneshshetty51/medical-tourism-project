import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, requireHospitalSession } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/analytics/reports
// Get all scheduled reports for the hospital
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
            const hospitalId = hospitalContext.hospitalId;

            // TODO: Implement scheduledReport model in Prisma schema
            // const reports = await prisma.scheduledReport.findMany({
            //     where: {
            //         hospitalId,
            //     },
            //     orderBy: {
            //         createdAt: 'desc',
            //     },
            // });

            // For now, return empty array until model is created
            return res.json({ reports: [] });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error fetching scheduled reports:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// POST /api/hospital/analytics/reports
// Create a new scheduled report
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
            const hospitalId = hospitalContext.hospitalId;

            const {
                name,
                reportType,
                format = 'EXCEL',
                frequency = 'ONCE',
                schedule,
                dateRange,
                filters,
                recipients,
            } = req.body;

            if (!name || !reportType) {
                return res.status(400).json({ error: 'Name and reportType are required' });
            }

            // Calculate nextRunAt based on frequency
            let nextRunAt: Date | null = null;
            if (frequency === 'ONCE' && schedule) {
                nextRunAt = new Date(schedule);
            } else if (frequency !== 'ONCE') {
                // For recurring reports, calculate next run time
                // This is a simplified version - in production, use a proper cron parser
                nextRunAt = new Date();
                if (frequency === 'DAILY') {
                    nextRunAt.setDate(nextRunAt.getDate() + 1);
                } else if (frequency === 'WEEKLY') {
                    nextRunAt.setDate(nextRunAt.getDate() + 7);
                } else if (frequency === 'MONTHLY') {
                    nextRunAt.setMonth(nextRunAt.getMonth() + 1);
                }
            }

            // TODO: Implement scheduledReport model in Prisma schema
            // const report = await prisma.scheduledReport.create({
            //     data: {
            //         hospitalId,
            //         name,
            //         reportType,
            //         format,
            //         frequency,
            //         schedule: schedule || null,
            //         dateRange: dateRange ? JSON.stringify(dateRange) : null,
            //         filters: filters ? JSON.stringify(filters) : null,
            //         recipients: recipients ? JSON.stringify(recipients) : null,
            //         nextRunAt,
            //     },
            // });

            // For now, return error until model is created
            return res.status(501).json({ error: 'Scheduled reports not yet implemented - model needs to be added to Prisma schema' });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error creating scheduled report:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// DELETE /api/hospital/analytics/reports/:id
// Delete a scheduled report
router.delete(
    '/:id',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalContext = await requireHospitalSession(userId);
            const hospitalId = hospitalContext.hospitalId;

            // TODO: Implement scheduledReport model in Prisma schema
            // const report = await prisma.scheduledReport.findUnique({
            //     where: { id },
            // });

            // if (!report) {
            //     return res.status(404).json({ error: 'Report not found' });
            // }

            // if (report.hospitalId !== hospitalId) {
            //     return res.status(403).json({ error: 'Forbidden' });
            // }

            // await prisma.scheduledReport.delete({
            //     where: { id },
            // });

            // For now, return error until model is created
            return res.status(501).json({ error: 'Scheduled reports not yet implemented - model needs to be added to Prisma schema' });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error deleting scheduled report:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
