import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/hospital/cases
 * Get all cases for the authenticated hospital
 */
router.get('/', authenticate, requireRole(ROLES.HOSPITAL), async (req: AuthenticatedRequest, res: Response) => {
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

        // Parse query parameters
        const limit = parseInt(req.query.limit as string || '50');
        const status = req.query.status as string;
        const search = req.query.search as string;
        const treatmentType = req.query.treatmentType as string;
        const country = req.query.country as string;
        const dateFrom = req.query.dateFrom as string;
        const dateTo = req.query.dateTo as string;

        const where: any = {
            hospitalId: hospitalUser.hospitalId,
        };

        if (status && status !== 'all') {
            where.status = status;
        }

        // Build case filters
        const caseWhere: any = {};

        if (treatmentType && treatmentType !== 'all') {
            caseWhere.treatmentType = { contains: treatmentType, mode: 'insensitive' };
        }

        if (country && country !== 'all') {
            caseWhere.OR = [
                { destinationCity: { contains: country, mode: 'insensitive' } },
                { destinationCountry: { contains: country, mode: 'insensitive' } },
            ];
        }

        if (dateFrom || dateTo) {
            caseWhere.createdAt = {};
            if (dateFrom) {
                caseWhere.createdAt.gte = new Date(dateFrom);
            }
            if (dateTo) {
                const toDate = new Date(dateTo);
                toDate.setHours(23, 59, 59, 999);
                caseWhere.createdAt.lte = toDate;
            }
        }

        if (search) {
            caseWhere.OR = [
                ...(caseWhere.OR || []),
                { patient: { name: { contains: search, mode: 'insensitive' } } },
                { treatmentType: { contains: search, mode: 'insensitive' } },
            ];
        }

        // Fetch cases
        const cases = await prisma.case.findMany({
            where: {
                ...where,
                ...caseWhere,
            },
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
                quotes: {
                    where: {
                        hospitalId: hospitalUser.hospitalId,
                    },
                },
                hospitalAssignments: {
                    where: {
                        hospitalId: hospitalUser.hospitalId,
                    },
                },
            },
            take: limit,
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Calculate stats
        const stats = {
            total: cases.length,
            active: cases.filter((c: any) => !['COMPLETED', 'CLOSED'].includes(c.status)).length,
            pendingQuotes: cases.filter((c: any) => 
                c.quotes.some((q: any) => q.status === 'PENDING')
            ).length,
        };

        res.json({ cases, stats });
    } catch (error: any) {
        console.error('Error fetching hospital cases:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
