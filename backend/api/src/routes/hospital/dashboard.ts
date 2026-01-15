import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/hospital/dashboard
 * Get hospital dashboard data
 */
router.get('/', authenticate, requireRole(ROLES.HOSPITAL), async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const hospitalUser = await prisma.hospitalUser.findUnique({
            where: { userId: req.user.id },
        });

        if (!hospitalUser) {
            return res.status(404).json({ error: 'Hospital not found' });
        }

        const hospitalId = hospitalUser.hospitalId;

        // Get hospital's case IDs first
        const hospitalAssignments = await prisma.caseHospitalAssignment.findMany({
            where: { hospitalId },
            select: { caseId: true },
        });
        const hospitalCaseIds = hospitalAssignments.map((a) => a.caseId);

        // Fetch all dashboard data in parallel
        const [
            casesData,
            leadsData,
            quotesData,
            paymentsData,
        ] = await Promise.all([
            // Cases stats
            prisma.caseHospitalAssignment.findMany({
                where: { hospitalId },
                include: {
                    case: {
                        select: { status: true },
                    },
                },
            }),
            // Leads stats
            prisma.hospitalLead.findMany({
                where: { hospitalId },
                select: { status: true, score: true },
            }),
            // Quotes stats
            prisma.quote.findMany({
                where: { hospitalId },
                select: { status: true, costMin: true, costMax: true },
            }),
            // Payments stats
            prisma.payment.findMany({
                where: { caseId: { in: hospitalCaseIds } },
                select: { status: true, amount: true, currency: true },
            }),
        ]);

        // Get recent cases with patient info
        const recentCases = await prisma.case.findMany({
            where: { id: { in: hospitalCaseIds } },
            include: {
                patient: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: 5,
        });

        // Get pending quotes with case info
        const pendingQuotes = await prisma.quote.findMany({
            where: {
                hospitalId,
                status: 'PENDING',
            },
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        patient: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: 5,
        });

        // Calculate monthly revenue (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const monthlyRevenue = paymentsData
            .filter((p: any) => 
                (p.status === 'PAID' || p.status === 'COMPLETED') &&
                new Date(p.createdAt || 0) >= thirtyDaysAgo
            )
            .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

        // Calculate stats
        const activeCases = casesData.filter((a: any) => 
            !['COMPLETED', 'CLOSED'].includes(a.case?.status)
        ).length;

        const pendingQuotesCount = quotesData.filter((q: any) => q.status === 'PENDING').length;

        const stats = {
            totalCases: casesData.length,
            activeCases,
            pendingQuotes: pendingQuotesCount,
            totalRevenue: paymentsData
                .filter((p: any) => p.status === 'PAID' || p.status === 'COMPLETED')
                .reduce((sum: number, p: any) => sum + (p.amount || 0), 0),
            monthlyRevenue,
            conversionRate: quotesData.length > 0 
                ? (quotesData.filter((q: any) => q.status === 'ACCEPTED').length / quotesData.length) * 100 
                : 0,
            averageQuoteValue: quotesData.length > 0
                ? quotesData.reduce((sum: number, q: any) => sum + ((q.costMin + q.costMax) / 2), 0) / quotesData.length
                : 0,
        };

        // Get upcoming appointments
        const upcomingAppointments = await prisma.appointment.findMany({
            where: {
                caseId: { in: hospitalCaseIds },
                status: { not: 'CANCELLED' },
                date: { gte: new Date() },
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
            },
            orderBy: { date: 'asc' },
            take: 5,
        });

        res.json({ 
            stats,
            recentCases,
            pendingQuotes,
            upcomingAppointments,
        });
    } catch (error: any) {
        console.error('Error fetching hospital dashboard:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
