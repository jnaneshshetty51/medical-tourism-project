/**
 * Admin API - Case Management Routes
 * Allows admins to merge cases and perform bulk actions
 */

import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, logCaseHistory } from '@medical-tourism-project/shared-utilities';
import { emitCaseUpdate } from '../../../../realtime/events-service';

const router = Router();

/**
 * GET /api/admin/cases
 * Get all cases with filters and pagination
 */
router.get(
    '/',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const page = parseInt((req.query.page as string) || '1');
            const pageSize = parseInt((req.query.pageSize as string) || '20');
            const search = req.query.search as string | undefined;
            const status = req.query.status as string | undefined;
            const stage = req.query.stage as string | undefined;
            const patientId = req.query.patientId as string | undefined;
            const hospitalId = req.query.hospitalId as string | undefined;

            const skip = (page - 1) * pageSize;

            const where: any = {};

            // Status filter
            if (status && status !== 'all') {
                where.status = status;
            }

            // Stage filter
            if (stage && stage !== 'all') {
                where.stage = stage;
            }

            // Patient filter
            if (patientId) {
                where.patientId = patientId;
            }

            // Hospital filter
            if (hospitalId) {
                where.hospitalAssignments = {
                    some: {
                        hospitalId: hospitalId,
                    },
                };
            }

            // Search filter
            if (search) {
                where.OR = [
                    { treatmentType: { contains: search, mode: 'insensitive' } },
                    { patient: { name: { contains: search, mode: 'insensitive' } } },
                    { patient: { email: { contains: search, mode: 'insensitive' } } },
                ];
            }

            // Get cases
            const [cases, total] = await Promise.all([
                prisma.case.findMany({
                    where,
                    include: {
                        patient: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                        hospitalAssignments: {
                            include: {
                                hospital: {
                                    select: {
                                        id: true,
                                        name: true,
                                    },
                                },
                            },
                            take: 1,
                        },
                    },
                    skip,
                    take: pageSize,
                    orderBy: {
                        createdAt: 'desc',
                    },
                }),
                prisma.case.count({ where }),
            ]);

            // Format response
            const formattedCases = cases.map((case_) => ({
                id: case_.id,
                patientId: case_.patientId,
                hospitalId: case_.hospitalAssignments[0]?.hospitalId,
                doctorId: case_.doctorId || undefined,
                status: case_.status,
                stage: case_.stage,
                treatmentType: case_.treatmentType || undefined,
                createdAt: case_.createdAt.toISOString(),
                updatedAt: case_.updatedAt.toISOString(),
                patient: case_.patient
                    ? {
                          id: case_.patient.id,
                          name: case_.patient.name,
                          email: case_.patient.email,
                      }
                    : undefined,
                hospital: case_.hospitalAssignments[0]?.hospital
                    ? {
                          id: case_.hospitalAssignments[0].hospital.id,
                          name: case_.hospitalAssignments[0].hospital.name,
                      }
                    : undefined,
            }));

            res.json({
                cases: formattedCases,
                total,
                page,
                pageSize,
                hasMore: skip + cases.length < total,
            });
        } catch (error: any) {
            console.error('Error fetching cases:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * GET /api/admin/cases/:id
 * Get case by ID
 */
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;

            const case_ = await prisma.case.findUnique({
                where: { id },
                include: {
                    patient: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phone: true,
                            country: true,
                        },
                    },
                    hospitalAssignments: {
                        include: {
                            hospital: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
                        },
                    },
                    quotes: true,
                    payments: true,
                },
            });

            if (!case_) {
                return res.status(404).json({ error: 'Case not found' });
            }

            res.json(case_);
        } catch (error: any) {
            console.error('Error fetching case:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * PATCH /api/admin/cases/:id
 * Update case
 */
router.patch(
    '/:id',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id } = req.params;
            const userId = req.user?.id;
            const updateData = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const updatedCase = await prisma.case.update({
                where: { id },
                data: updateData,
                include: {
                    patient: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            });

            // Log the update
            await logCaseHistory(
                id,
                'CASE_UPDATED',
                'Case updated by admin',
                userId,
                updateData
            );

            // Emit real-time update
            if (updatedCase.patient) {
                emitCaseUpdate(id, updatedCase.patient.id, {
                    action: 'updated',
                });
            }

            res.json(updatedCase);
        } catch (error: any) {
            console.error('Error updating case:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

/**
 * POST /api/admin/cases
 * Create new case
 */
router.post(
    '/',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const caseData = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const newCase = await prisma.case.create({
                data: {
                    ...caseData,
                    createdBy: userId,
                },
                include: {
                    patient: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            });

            // Log the creation
            await logCaseHistory(
                newCase.id,
                'CASE_CREATED',
                'Case created by admin',
                userId,
                caseData
            );

            res.status(201).json(newCase);
        } catch (error: any) {
            console.error('Error creating case:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// POST /api/admin/cases/merge
router.post(
    '/merge',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { sourceCaseIds, targetCaseId, reason } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!sourceCaseIds || !Array.isArray(sourceCaseIds) || sourceCaseIds.length === 0) {
                return res.status(400).json({ error: 'Source case IDs are required' });
            }

            if (!targetCaseId) {
                return res.status(400).json({ error: 'Target case ID is required' });
            }

            if (!reason || reason.trim().length === 0) {
                return res.status(400).json({ error: 'Merge reason is required' });
            }

            // Verify all cases exist and belong to the same patient
            const cases = await prisma.case.findMany({
                where: {
                    id: { in: [...sourceCaseIds, targetCaseId] },
                },
                include: {
                    patient: {
                        select: { id: true },
                    },
                },
            });

            if (cases.length !== sourceCaseIds.length + 1) {
                return res.status(404).json({ error: 'One or more cases not found' });
            }

            const targetCase = cases.find((c) => c.id === targetCaseId);
            if (!targetCase) {
                return res.status(404).json({ error: 'Target case not found' });
            }

            // Verify all cases belong to the same patient
            const patientId = targetCase.patientId;
            const allSamePatient = cases.every((c) => c.patientId === patientId);
            if (!allSamePatient) {
                return res.status(400).json({
                    error: 'All cases must belong to the same patient',
                });
            }

            // Verify source cases are not already merged or closed
            const sourceCases = cases.filter((c) => sourceCaseIds.includes(c.id));
            const invalidSourceCases = sourceCases.filter(
                (c) => c.status === 'CLOSED' || c.status === 'CANCELLED' || c.isMerged
            );
            if (invalidSourceCases.length > 0) {
                return res.status(400).json({
                    error: 'Cannot merge closed, cancelled, or already merged cases',
                });
            }

            // Perform merge transaction
            const result = await prisma.$transaction(async (tx) => {
                // 1. Move all quotes from source cases to target case
                await tx.quote.updateMany({
                    where: {
                        caseId: { in: sourceCaseIds },
                    },
                    data: {
                        caseId: targetCaseId,
                    },
                });

                // 2. Move all payments from source cases to target case
                await tx.payment.updateMany({
                    where: {
                        caseId: { in: sourceCaseIds },
                    },
                    data: {
                        caseId: targetCaseId,
                    },
                });

                // 3. Move all documents from source cases to target case
                await tx.caseFile.updateMany({
                    where: {
                        caseId: { in: sourceCaseIds },
                    },
                    data: {
                        caseId: targetCaseId,
                    },
                });

                // 4. Move all messages from source cases to target case
                await tx.message.updateMany({
                    where: {
                        caseId: { in: sourceCaseIds },
                    },
                    data: {
                        caseId: targetCaseId,
                    },
                });

                // 5. Move all appointments from source cases to target case
                await tx.appointment.updateMany({
                    where: {
                        caseId: { in: sourceCaseIds },
                    },
                    data: {
                        caseId: targetCaseId,
                    },
                });

                // 6. Move all case assignments from source cases to target case
                await tx.caseAssignment.updateMany({
                    where: {
                        caseId: { in: sourceCaseIds },
                    },
                    data: {
                        caseId: targetCaseId,
                    },
                });

                // 7. Move all medical opinions from source cases to target case
                await tx.medicalOpinion.updateMany({
                    where: {
                        caseId: { in: sourceCaseIds },
                    },
                    data: {
                        caseId: targetCaseId,
                    },
                });

                // 8. Mark source cases as merged
                await tx.case.updateMany({
                    where: {
                        id: { in: sourceCaseIds },
                    },
                    data: {
                        isMerged: true,
                        mergedIntoCaseId: targetCaseId,
                        mergedAt: new Date(),
                        mergedBy: userId,
                        mergeReason: reason,
                        status: 'CLOSED',
                    },
                });

                // 9. Log merge in target case history
                await logCaseHistory(
                    targetCaseId,
                    'CASE_MERGED',
                    `Merged ${sourceCaseIds.length} case(s) into this case. Reason: ${reason}`,
                    userId,
                    {
                        sourceCaseIds,
                        reason,
                    }
                );

                // 10. Log merge in each source case history
                for (const sourceCaseId of sourceCaseIds) {
                    await logCaseHistory(
                        sourceCaseId,
                        'CASE_MERGED_INTO',
                        `This case was merged into case ${targetCaseId}. Reason: ${reason}`,
                        userId,
                        {
                            targetCaseId,
                            reason,
                        }
                    );
                }

                // 11. Get updated target case
                const updatedTargetCase = await tx.case.findUnique({
                    where: { id: targetCaseId },
                    include: {
                        patient: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                });

                return updatedTargetCase;
            });

            // Emit real-time update
            if (result && result.patient) {
                emitCaseUpdate(targetCaseId, result.patient.id, {
                    action: 'merged',
                    sourceCaseIds,
                });
            }

            return res.json({
                success: true,
                message: `Successfully merged ${sourceCaseIds.length} case(s) into case ${targetCaseId}`,
                targetCase: result,
            });
        } catch (error: any) {
            console.error('Error merging cases:', error);
            return res.status(500).json({ error: error.message || 'Failed to merge cases' });
        }
    }
);

// POST /api/admin/cases/bulk-action
router.post(
    '/bulk-action',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { caseIds, action, reason, data } = req.body;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            if (!caseIds || !Array.isArray(caseIds) || caseIds.length === 0) {
                return res.status(400).json({ error: 'Case IDs are required' });
            }

            if (!action) {
                return res.status(400).json({ error: 'Action is required' });
            }

            const validActions = ['assign', 'status', 'lock', 'unlock', 'pause', 'resume', 'cancel'];
            if (!validActions.includes(action)) {
                return res.status(400).json({ error: `Invalid action. Must be one of: ${validActions.join(', ')}` });
            }

            // Verify all cases exist
            const cases = await prisma.case.findMany({
                where: {
                    id: { in: caseIds },
                },
                include: {
                    patient: {
                        select: { id: true },
                    },
                },
            });

            if (cases.length !== caseIds.length) {
                return res.status(404).json({ error: 'One or more cases not found' });
            }

            // Perform bulk action
            const results = await prisma.$transaction(async (tx) => {
                const updates: any[] = [];

                switch (action) {
                    case 'assign':
                        if (!data?.caseManagerId) {
                            throw new Error('Case manager ID is required for assign action');
                        }
                        await tx.case.updateMany({
                            where: { id: { in: caseIds } },
                            data: { assignedTo: data.caseManagerId },
                        });
                        for (const caseId of caseIds) {
                            await logCaseHistory(
                                caseId,
                                'CASE_MANAGER_ASSIGNED',
                                `Case manager assigned via bulk action`,
                                userId,
                                { caseManagerId: data.caseManagerId }
                            );
                        }
                        break;

                    case 'status':
                        if (!data?.status) {
                            throw new Error('Status is required for status action');
                        }
                        if (!reason) {
                            throw new Error('Reason is required for status change');
                        }
                        await tx.case.updateMany({
                            where: { id: { in: caseIds } },
                            data: { status: data.status },
                        });
                        for (const caseId of caseIds) {
                            await logCaseHistory(
                                caseId,
                                'STATUS_CHANGED',
                                `Status changed to ${data.status} via bulk action. Reason: ${reason}`,
                                userId,
                                { status: data.status, reason }
                            );
                        }
                        break;

                    case 'lock':
                        if (!reason) {
                            throw new Error('Reason is required for lock action');
                        }
                        await tx.case.updateMany({
                            where: { id: { in: caseIds } },
                            data: { isLocked: true },
                        });
                        for (const caseId of caseIds) {
                            await logCaseHistory(
                                caseId,
                                'CASE_LOCKED',
                                `Case locked via bulk action. Reason: ${reason}`,
                                userId,
                                { reason }
                            );
                        }
                        break;

                    case 'unlock':
                        await tx.case.updateMany({
                            where: { id: { in: caseIds } },
                            data: { isLocked: false },
                        });
                        for (const caseId of caseIds) {
                            await logCaseHistory(
                                caseId,
                                'CASE_UNLOCKED',
                                `Case unlocked via bulk action`,
                                userId
                            );
                        }
                        break;

                    case 'pause':
                        if (!reason) {
                            throw new Error('Reason is required for pause action');
                        }
                        await tx.case.updateMany({
                            where: { id: { in: caseIds } },
                            data: { isPaused: true },
                        });
                        for (const caseId of caseIds) {
                            await logCaseHistory(
                                caseId,
                                'CASE_PAUSED',
                                `Case paused via bulk action. Reason: ${reason}`,
                                userId,
                                { reason }
                            );
                        }
                        break;

                    case 'resume':
                        await tx.case.updateMany({
                            where: { id: { in: caseIds } },
                            data: { isPaused: false },
                        });
                        for (const caseId of caseIds) {
                            await logCaseHistory(
                                caseId,
                                'CASE_RESUMED',
                                `Case resumed via bulk action`,
                                userId
                            );
                        }
                        break;

                    case 'cancel':
                        if (!reason) {
                            throw new Error('Reason is required for cancel action');
                        }
                        await tx.case.updateMany({
                            where: { id: { in: caseIds } },
                            data: { status: 'CANCELLED', isCancelled: true },
                        });
                        for (const caseId of caseIds) {
                            await logCaseHistory(
                                caseId,
                                'CASE_CANCELLED',
                                `Case cancelled via bulk action. Reason: ${reason}`,
                                userId,
                                { reason }
                            );
                        }
                        break;
                }

                return { success: true, count: caseIds.length };
            });

            // Emit real-time updates for all affected cases
            for (const caseRecord of cases) {
                if (caseRecord.patient) {
                    emitCaseUpdate(caseRecord.id, caseRecord.patient.id, {
                        action,
                        bulk: true,
                    });
                }
            }

            return res.json({
                success: true,
                message: `Successfully performed ${action} on ${caseIds.length} case(s)`,
                ...results,
            });
        } catch (error: any) {
            console.error('Error performing bulk action:', error);
            return res.status(500).json({ error: error.message || 'Failed to perform bulk action' });
        }
    }
);

export default router;
