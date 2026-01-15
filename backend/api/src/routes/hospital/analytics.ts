import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, requireHospitalSession } from '@medical-tourism-project/shared-utilities';
import { format, subMonths, startOfDay, endOfDay } from 'date-fns';

const router = Router();

// GET /api/hospital/analytics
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

            const startDateParam = req.query.startDate as string | undefined;
            const endDateParam = req.query.endDate as string | undefined;

            const startDate = startDateParam
                ? startOfDay(new Date(startDateParam))
                : subMonths(new Date(), 6);
            const endDate = endDateParam ? endOfDay(new Date(endDateParam)) : endOfDay(new Date());

            // Get all assignments for this hospital
            const assignments = await prisma.caseHospitalAssignment.findMany({
                where: {
                    hospitalId,
                    createdAt: { gte: startDate, lte: endDate },
                },
                include: {
                    case: {
                        include: {
                            quotes: {
                                where: { hospitalId },
                            },
                            patient: {
                                select: {
                                    country: true,
                                },
                            },
                        },
                    },
                },
            });

            // Quote Analytics
            const quotes = assignments.flatMap((a) => a.case.quotes);
            const acceptedQuotes = quotes.filter((q) => q.status === 'ACCEPTED');
            const pendingQuotes = quotes.filter((q) => q.status === 'PENDING');
            const rejectedQuotes = quotes.filter((q) => q.status === 'REJECTED');

            const quoteConversionRate =
                quotes.length > 0 ? (acceptedQuotes.length / quotes.length) * 100 : 0;

            const totalRevenue = acceptedQuotes.reduce(
                (sum, q) => sum + (q.costMin + q.costMax) / 2,
                0
            );

            // Case Status Distribution
            const statusDistribution = assignments.reduce(
                (acc, a) => {
                    acc[a.status] = (acc[a.status] || 0) + 1;
                    return acc;
                },
                {} as Record<string, number>
            );

            // Patient Demographics
            const patientCountries = assignments.reduce(
                (acc, a) => {
                    const country = a.case.patient?.country || 'Unknown';
                    acc[country] = (acc[country] || 0) + 1;
                    return acc;
                },
                {} as Record<string, number>
            );

            // Treatment Types
            const treatmentTypes = assignments.reduce(
                (acc, a) => {
                    const type = a.case.treatmentType || 'Unknown';
                    acc[type] = (acc[type] || 0) + 1;
                    return acc;
                },
                {} as Record<string, number>
            );

            // Timeline data (cases per month)
            const timelineData: Record<string, number> = {};
            assignments.forEach((a) => {
                const month = format(a.createdAt, 'yyyy-MM');
                timelineData[month] = (timelineData[month] || 0) + 1;
            });

            // Average quote value
            const averageQuoteValue =
                acceptedQuotes.length > 0 ? totalRevenue / acceptedQuotes.length : 0;

            return res.json({
                quotes: {
                    total: quotes.length,
                    accepted: acceptedQuotes.length,
                    pending: pendingQuotes.length,
                    rejected: rejectedQuotes.length,
                    conversionRate: quoteConversionRate,
                    averageValue: averageQuoteValue,
                },
                revenue: {
                    total: totalRevenue,
                },
                cases: {
                    total: assignments.length,
                    statusDistribution,
                },
                demographics: {
                    countries: Object.entries(patientCountries).map(([name, value]) => ({
                        name,
                        value,
                    })),
                    treatments: Object.entries(treatmentTypes).map(([name, value]) => ({
                        name,
                        value,
                    })),
                },
                timeline: Object.entries(timelineData).map(([month, count]) => ({
                    month,
                    count,
                })),
            });
        } catch (error: any) {
            if (error.status) {
                return res.status(error.status).json({ error: error.message });
            }
            console.error('Error fetching hospital analytics:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
