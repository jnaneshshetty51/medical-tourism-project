import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import {
    prisma,
    requireHospitalSession,
    ensureCaseAccess,
    logCaseHistory,
    createNotification,
} from '@medical-tourism-project/shared-utilities';

const router = Router();

const ALLOWED_STATUSES = ['DRAFT', 'SUBMITTED', 'REVISION_REQUESTED', 'APPROVED'];

// GET /api/hospital/cases/:id/quotes
router.get(
    '/:id/quotes',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            await ensureCaseAccess(caseId, hospitalId);

            const quotes = await prisma.quote.findMany({
                where: { caseId, hospitalId },
                orderBy: { updatedAt: 'desc' },
            });

            return res.json({ quotes });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error fetching hospital quotes', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// POST /api/hospital/cases/:id/quotes
router.post(
    '/:id/quotes',
    authenticate,
    requireRole(ROLES.HOSPITAL),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;
            const { id: caseId } = req.params;

            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;
            
            // Get hospital name for notifications
            const hospital = await prisma.hospital.findUnique({
                where: { id: hospitalId },
                select: { name: true },
            });
            const hospitalName = hospital?.name || null;

            const body = req.body;
            const {
                quoteId,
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
                status = 'DRAFT',
            } = body;

            if (!procedureName || costMin === undefined || costMax === undefined) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            if (!ALLOWED_STATUSES.includes(status)) {
                return res.status(400).json({ error: 'Unsupported status' });
            }

            const numericCostMin = parseFloat(costMin);
            const numericCostMax = parseFloat(costMax);

            if (Number.isNaN(numericCostMin) || Number.isNaN(numericCostMax)) {
                return res.status(400).json({ error: 'Invalid cost values' });
            }

            await ensureCaseAccess(caseId, hospitalId);

            let quote;
            const moderationStatus = status === 'SUBMITTED' ? 'SUBMITTED' : 'PENDING';

            if (quoteId) {
                const existingQuote = await prisma.quote.findUnique({
                    where: { id: quoteId },
                });
                if (!existingQuote || existingQuote.hospitalId !== hospitalId) {
                    return res.status(404).json({ error: 'Quote not found' });
                }
                quote = await prisma.quote.update({
                    where: { id: quoteId },
                    data: {
                        procedureName,
                        costMin: numericCostMin,
                        costMax: numericCostMax,
                        currency,
                        hospitalStayDays: hospitalStayDays
                            ? parseInt(hospitalStayDays, 10)
                            : null,
                        totalStayDays: totalStayDays ? parseInt(totalStayDays, 10) : null,
                        roomType,
                        inclusions:
                            typeof inclusions === 'string'
                                ? inclusions
                                : JSON.stringify(inclusions),
                        exclusions:
                            typeof exclusions === 'string'
                                ? exclusions
                                : JSON.stringify(exclusions),
                        notes,
                        costBreakdown: costBreakdown ? JSON.stringify(costBreakdown) : null,
                        validUntil: validUntil ? new Date(validUntil) : null,
                        termsAndConditions,
                        status,
                        moderationStatus,
                    },
                });
            } else {
                quote = await prisma.quote.create({
                    data: {
                        caseId,
                        hospitalId,
                        procedureName,
                        costMin: numericCostMin,
                        costMax: numericCostMax,
                        currency,
                        hospitalStayDays: hospitalStayDays
                            ? parseInt(hospitalStayDays, 10)
                            : null,
                        totalStayDays: totalStayDays ? parseInt(totalStayDays, 10) : null,
                        roomType,
                        inclusions:
                            typeof inclusions === 'string'
                                ? inclusions
                                : JSON.stringify(inclusions),
                        exclusions:
                            typeof exclusions === 'string'
                                ? exclusions
                                : JSON.stringify(exclusions),
                        notes,
                        costBreakdown: costBreakdown ? JSON.stringify(costBreakdown) : null,
                        validUntil: validUntil ? new Date(validUntil) : null,
                        termsAndConditions,
                        status,
                        moderationStatus,
                    },
                });
            }

            await logCaseHistory(
                caseId,
                status === 'SUBMITTED' ? 'QUOTE_SUBMITTED' : 'QUOTE_SAVED',
                `${hospitalName || 'Hospital'} ${status === 'SUBMITTED' ? 'submitted' : 'updated'} a quote`,
                userId
            );

            // Emit real-time event when quote is submitted
            if (status === 'SUBMITTED') {
                const caseRecord = await prisma.case.findUnique({
                    where: { id: caseId },
                    select: { patientId: true },
                });
                
                if (caseRecord?.patientId) {
                    const { emitQuoteCreated } = require('../../../../realtime/events-service');
                    emitQuoteCreated(caseId, quote.id, caseRecord.patientId, {
                        hospitalName,
                        procedureName: quote.procedureName,
                        costMin: quote.costMin,
                        costMax: quote.costMax,
                    });
                }
            }

            // Notify patient and assigned admin when quote is submitted
            if (status === 'SUBMITTED') {
                const caseWithDetails = await prisma.case.findUnique({
                    where: { id: caseId },
                    select: {
                        patientId: true,
                        assignedToId: true,
                    },
                });

                // Notify patient
                if (caseWithDetails?.patientId) {
                    await createNotification({
                        userId: caseWithDetails.patientId,
                        type: 'QUOTE',
                        title: 'New Quote Available',
                        message: `A new quote has been submitted for your case`,
                        link: `/patient/quotes`,
                        priority: 'HIGH',
                        category: 'QUOTE_UPDATE',
                        metadata: {
                            quoteId: quote.id,
                            caseId,
                            action: 'submitted',
                        },
                    }).catch((err) => console.error('Error creating notification:', err));
                }

                // Notify assigned admin
                if (caseWithDetails?.assignedToId) {
                    await createNotification({
                        userId: caseWithDetails.assignedToId,
                        type: 'QUOTE',
                        title: 'Quote Submitted',
                        message: `Hospital ${hospitalName || 'Hospital'} has submitted a quote for case ${caseId}`,
                        link: `/admin/cases/${caseId}`,
                        priority: 'NORMAL',
                        category: 'QUOTE_UPDATE',
                        metadata: {
                            quoteId: quote.id,
                            caseId,
                            action: 'submitted',
                        },
                    }).catch((err) => console.error('Error creating notification:', err));
                }
            }

            return res.json({ quote });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error upserting hospital quote', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
