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

                // 8. Mark source cases as merged (using isDuplicate field for now)
                // TODO: Add isMerged, mergedIntoCaseId, mergedAt, mergedBy, mergeReason fields to Case model
                await tx.case.updateMany({
                    where: {
                        id: { in: sourceCaseIds },
                    },
                    data: {
                        isDuplicate: true, // Using isDuplicate to mark as merged
                        originalCaseId: targetCaseId, // Using originalCaseId to track merge target
                        status: 'CLOSED',
                        duplicateReason: `Merged into case ${targetCaseId}. Reason: ${reason}`,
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
