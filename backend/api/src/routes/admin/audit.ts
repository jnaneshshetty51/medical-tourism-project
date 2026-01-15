/**
 * Admin API - Audit Log Routes
 * Allows admins to view audit trails
 */

import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/admin/audit
router.get(
    '/',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const page = parseInt((req.query.page as string) || '1');
            const limit = parseInt((req.query.limit as string) || '50');
            const action = req.query.action as string | undefined;
            const resource = req.query.resource as string | undefined;
            const userId = req.query.userId as string | undefined;
            const resourceId = req.query.resourceId as string | undefined;
            const startDate = req.query.startDate as string | undefined;
            const endDate = req.query.endDate as string | undefined;

            const skip = (page - 1) * limit;

            const where: any = {};

            if (action) where.action = action;
            if (resource) where.resource = resource;
            if (userId) where.userId = userId;
            if (resourceId) where.resourceId = resourceId;
            if (startDate || endDate) {
                where.createdAt = {};
                if (startDate) where.createdAt.gte = new Date(startDate);
                if (endDate) where.createdAt.lte = new Date(endDate);
            }

            const [logs, total] = await Promise.all([
                prisma.auditLog.findMany({
                    where,
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                role: true,
                            },
                        },
                    },
                    skip,
                    take: limit,
                    orderBy: { createdAt: 'desc' },
                }),
                prisma.auditLog.count({ where }),
            ]);

            // Parse details JSON
            const logsWithParsedDetails = logs.map((log) => ({
                ...log,
                details: log.details ? JSON.parse(log.details) : null,
            }));

            return res.json({
                logs: logsWithParsedDetails,
                total,
                page,
                limit,
            });
        } catch (error) {
            console.error('Error fetching audit logs:', error);
            return res.status(500).json({ error: 'Failed to fetch audit logs' });
        }
    }
);

// GET /api/admin/audit/:id
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;

            const log = await prisma.auditLog.findUnique({
                where: { id },
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            role: true,
                        },
                    },
                },
            });

            if (!log) {
                return res.status(404).json({ error: 'Audit log not found' });
            }

            return res.json({
                ...log,
                details: log.details ? JSON.parse(log.details) : null,
            });
        } catch (error) {
            console.error('Error fetching audit log:', error);
            return res.status(500).json({ error: 'Failed to fetch audit log' });
        }
    }
);

// GET /api/admin/audit/stats
router.get(
    '/stats',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const startDate = req.query.startDate as string | undefined;
            const endDate = req.query.endDate as string | undefined;

            const where: any = {};
            if (startDate || endDate) {
                where.createdAt = {};
                if (startDate) where.createdAt.gte = new Date(startDate);
                if (endDate) where.createdAt.lte = new Date(endDate);
            }

            const [totalLogs, byAction, byResource, byUser] = await Promise.all([
                prisma.auditLog.count({ where }),
                prisma.auditLog.groupBy({
                    by: ['action'],
                    where,
                    _count: true,
                }),
                prisma.auditLog.groupBy({
                    by: ['resource'],
                    where,
                    _count: true,
                }),
                prisma.auditLog.groupBy({
                    by: ['userId'],
                    where,
                    _count: true,
                }),
            ]);

            return res.json({
                totalLogs,
                byAction: byAction.map((item) => ({
                    action: item.action,
                    count: item._count,
                })),
                byResource: byResource.map((item) => ({
                    resource: item.resource,
                    count: item._count,
                })),
                byUser: byUser
                    .filter((item) => item.userId)
                    .map((item) => ({
                        userId: item.userId,
                        count: item._count,
                    })),
            });
        } catch (error) {
            console.error('Error fetching audit stats:', error);
            return res.status(500).json({ error: 'Failed to fetch audit stats' });
        }
    }
);

export default router;
