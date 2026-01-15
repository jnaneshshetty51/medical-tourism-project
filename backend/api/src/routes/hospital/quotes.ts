import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/hospital/quotes
 * Get all quotes for the authenticated hospital
 */
router.get('/', authenticate, requireRole(ROLES.HOSPITAL), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: req.user.id },
            include: { hospital: true },
        });

        if (!hospitalUser) {
            return res.status(403).json({ error: 'Hospital membership not found' });
        }

        const status = req.query.status as string;
        const caseId = req.query.caseId as string;

        const where: any = {
            hospitalId: hospitalUser.hospitalId,
        };

        if (status) {
            where.status = status;
        }

        if (caseId) {
            where.caseId = caseId;
        }

        const quotes = await prisma.quote.findMany({
            where,
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        destinationCity: true,
                        patient: {
                            select: {
                                name: true,
                                email: true,
                                id: true,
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
            orderBy: { createdAt: 'desc' },
        });

        // Calculate stats
        const stats = {
            total: quotes.length,
            pending: quotes.filter((q) => q.status === 'PENDING').length,
            accepted: quotes.filter((q) => q.status === 'ACCEPTED').length,
            rejected: quotes.filter((q) => q.status === 'REJECTED').length,
            expired: quotes.filter((q) => {
                if (!q.validUntil) return false;
                return new Date(q.validUntil) < new Date();
            }).length,
        };

        res.json({ quotes, stats });
    } catch (error: any) {
        console.error('Error fetching hospital quotes:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * POST /api/hospital/quotes
 * Create a new quote
 */
router.post('/', authenticate, requireRole(ROLES.HOSPITAL), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Get hospital user membership
        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: req.user.id },
        });

        if (!hospitalUser) {
            return res.status(403).json({ error: 'Hospital membership not found' });
        }

        const { caseId, procedureName, costMin, costMax, currency, notes, validityDays } = req.body;

        // Validate required fields
        if (!caseId || costMin === undefined || costMax === undefined) {
            return res.status(400).json({
                error: 'Case ID, cost minimum, and cost maximum are required',
            });
        }

        // Check if case exists
        const caseRecord = await prisma.case.findUnique({
            where: { id: caseId },
        });

        if (!caseRecord) {
            return res.status(404).json({ error: 'Case not found' });
        }

        // Use procedureName from request or fallback to treatmentType from case
        const finalProcedureName = procedureName || caseRecord.treatmentType || 'Treatment';

        // Calculate expiry date
        const validUntil = validityDays
            ? new Date(Date.now() + validityDays * 24 * 60 * 60 * 1000)
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // Default 30 days

        // Create the quote
        const quote = await prisma.quote.create({
            data: {
                caseId,
                hospitalId: hospitalUser.hospitalId,
                procedureName: finalProcedureName,
                costMin: parseFloat(costMin),
                costMax: parseFloat(costMax),
                currency: currency || 'USD',
                notes: notes || null,
                status: 'PENDING',
                validUntil,
                moderationStatus: 'PENDING',
            },
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        patient: {
                            select: {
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

        res.status(201).json({ quote });
    } catch (error: any) {
        console.error('Error creating quote:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
