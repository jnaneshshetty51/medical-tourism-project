import { Router, Response } from 'express';
import { authenticate, requireAdmin, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, logCaseHistory, requireHospitalSession, createNotification } from '@medical-tourism-project/shared-utilities';

const router = Router();

// GET /api/hospital/quotes/:id
router.get(
    '/:id',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id: quoteId } = req.params;
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get hospital user membership
            const hospitalContext = await requireHospitalSession(userId);

            const quote = await prisma.quote.findUnique({
                where: { id: quoteId },
                include: {
                    case: {
                        select: {
                            id: true,
                            treatmentType: true,
                            patient: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
                        },
                    },
                    hospital: {
                        select: {
                            name: true,
                        },
                    },
                },
            });

            if (!quote) {
                return res.status(404).json({ error: 'Quote not found' });
            }

            // Verify hospital owns this quote
            if (quote.hospitalId !== hospitalContext.hospitalId) {
                return res.status(403).json({ error: 'Access denied' });
            }

            return res.json({ quote });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error fetching quote:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// PUT /api/hospital/quotes/:id
router.put(
    '/:id',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { id: quoteId } = req.params;
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get hospital user membership
            const hospitalContext = await requireHospitalSession(userId);

            const body = req.body;

            // Fetch existing quote
            const existingQuote = await prisma.quote.findUnique({
                where: { id: quoteId },
                include: {
                    case: {
                        select: {
                            id: true,
                            patient: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
                        },
                    },
                },
            });

            if (!existingQuote) {
                return res.status(404).json({ error: 'Quote not found' });
            }

            // Verify hospital owns this quote
            if (existingQuote.hospitalId !== hospitalContext.hospitalId) {
                return res.status(403).json({ error: 'Access denied' });
            }

            // Allow revisions for SUBMITTED quotes, but not for ACCEPTED or REJECTED
            const allowRevision =
                existingQuote.status === 'PENDING' || existingQuote.status === 'SUBMITTED';

            if (
                !allowRevision &&
                (existingQuote.status === 'ACCEPTED' || existingQuote.status === 'REJECTED')
            ) {
                return res.status(400).json({
                    error:
                        'Cannot update quote that has been accepted or rejected by patient. Please create a new quote instead.',
                });
            }

            // Store old values for revision history
            const oldValues = {
                procedureName: existingQuote.procedureName,
                costMin: existingQuote.costMin,
                costMax: existingQuote.costMax,
                currency: existingQuote.currency,
                hospitalStayDays: existingQuote.hospitalStayDays,
                totalStayDays: existingQuote.totalStayDays,
                roomType: existingQuote.roomType,
                inclusions: existingQuote.inclusions,
                exclusions: existingQuote.exclusions,
                notes: existingQuote.notes,
            };

            // Extract update fields
            const {
                procedureName,
                costMin,
                costMax,
                currency = 'USD',
                hospitalStayDays,
                totalStayDays,
                roomType,
                inclusions,
                exclusions,
                notes,
                costBreakdown,
                validUntil,
                termsAndConditions,
            } = body;

            // Validate required fields
            if (procedureName === undefined || costMin === undefined || costMax === undefined) {
                return res.status(400).json({
                    error: 'Missing required fields: procedureName, costMin, costMax',
                });
            }

            // Update quote
            const updateData: any = {
                procedureName:
                    procedureName !== undefined ? procedureName : existingQuote.procedureName,
                costMin: costMin !== undefined ? parseFloat(costMin) : existingQuote.costMin,
                costMax: costMax !== undefined ? parseFloat(costMax) : existingQuote.costMax,
                currency: currency || existingQuote.currency,
                hospitalStayDays:
                    hospitalStayDays !== undefined
                        ? hospitalStayDays
                            ? parseInt(hospitalStayDays)
                            : null
                        : existingQuote.hospitalStayDays,
                totalStayDays:
                    totalStayDays !== undefined
                        ? totalStayDays
                            ? parseInt(totalStayDays)
                            : null
                        : existingQuote.totalStayDays,
                roomType: roomType !== undefined ? roomType : existingQuote.roomType,
                inclusions:
                    inclusions !== undefined
                        ? typeof inclusions === 'string'
                            ? inclusions
                            : JSON.stringify(inclusions)
                        : existingQuote.inclusions,
                exclusions:
                    exclusions !== undefined
                        ? typeof exclusions === 'string'
                            ? exclusions
                            : JSON.stringify(exclusions)
                        : existingQuote.exclusions,
                notes: notes !== undefined ? notes : existingQuote.notes,
                costBreakdown:
                    costBreakdown !== undefined
                        ? typeof costBreakdown === 'string'
                            ? costBreakdown
                            : JSON.stringify(costBreakdown)
                        : existingQuote.costBreakdown,
                validUntil:
                    validUntil !== undefined
                        ? validUntil
                            ? new Date(validUntil)
                            : null
                        : existingQuote.validUntil,
                termsAndConditions:
                    termsAndConditions !== undefined
                        ? termsAndConditions
                        : existingQuote.termsAndConditions,
                revisionRequested: false,
                revisionRequestReason: null,
            };

            // If quote was SUBMITTED, reset to PENDING so patient can review the revision
            if (existingQuote.status === 'SUBMITTED') {
                updateData.status = 'PENDING';
            }

            const updatedQuote = await prisma.quote.update({
                where: { id: quoteId },
                data: updateData,
                include: {
                    case: {
                        select: {
                            id: true,
                            treatmentType: true,
                            patient: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                },
                            },
                        },
                    },
                    hospital: {
                        select: {
                            name: true,
                        },
                    },
                },
            });

            // Log revision in case history
            const changes: string[] = [];
            if (oldValues.procedureName !== updatedQuote.procedureName) {
                changes.push(
                    `Procedure: ${oldValues.procedureName} → ${updatedQuote.procedureName}`
                );
            }
            if (
                oldValues.costMin !== updatedQuote.costMin ||
                oldValues.costMax !== updatedQuote.costMax
            ) {
                changes.push(
                    `Cost: ${oldValues.currency} ${oldValues.costMin}-${oldValues.costMax} → ${updatedQuote.currency} ${updatedQuote.costMin}-${updatedQuote.costMax}`
                );
            }
            if (oldValues.hospitalStayDays !== updatedQuote.hospitalStayDays) {
                changes.push(
                    `Hospital Stay: ${oldValues.hospitalStayDays || 'N/A'} → ${updatedQuote.hospitalStayDays || 'N/A'} days`
                );
            }

            // Get hospital name for logging
            const hospital = await prisma.hospital.findUnique({
                where: { id: hospitalContext.hospitalId },
                select: { name: true },
            });
            const hospitalName = hospital?.name || 'Hospital';

            await logCaseHistory(
                existingQuote.caseId,
                'QUOTE_REVISED',
                `Quote revised by ${hospitalName}${
                    changes.length > 0 ? `: ${changes.join(', ')}` : ''
                }`,
                userId
            );

            // Notify patient about quote revision
            if (updatedQuote.case.patient.id) {
                await createNotification({
                    userId: updatedQuote.case.patient.id,
                    type: 'QUOTE',
                    title: 'Quote Updated',
                    message: `Hospital ${hospitalName} has updated your quote${changes.length > 0 ? `: ${changes.join(', ')}` : ''}`,
                    link: `/patient/quotes`,
                    priority: 'HIGH',
                    category: 'QUOTE_UPDATE',
                    metadata: {
                        quoteId,
                        caseId: existingQuote.caseId,
                        action: 'revised',
                        changes,
                    },
                }).catch((err) => console.error('Error creating notification:', err));
            }

            return res.json({ quote: updatedQuote });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error updating quote:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
