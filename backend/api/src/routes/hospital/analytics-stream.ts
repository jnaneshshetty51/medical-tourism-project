import { Router, Request, Response, NextFunction } from 'express';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, requireHospitalSession } from '@medical-tourism-project/shared-utilities';
import { subMonths, startOfDay, endOfDay } from 'date-fns';
import { verifyToken } from '@medical-tourism-project/shared-auth';
import { AuthenticatedRequest } from '../../middleware/auth';

const router = Router();

/**
 * Custom authentication middleware for SSE (supports token in query params)
 */
async function authenticateSSE(req: Request, res: Response, next: NextFunction) {
    try {
        // For SSE, check token from query param or Authorization header
        const token = (req.query.token as string) || req.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ error: 'Unauthorized - No token provided' });
        }

        const decoded = verifyToken(token);
        
        // Attach user to request
        (req as any).user = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role,
        };

        // Check role
        if (decoded.role !== ROLES.HOSPITAL) {
            return res.status(403).json({ error: 'Forbidden - Hospital access required' });
        }

        next();
    } catch (error: any) {
        return res.status(401).json({ error: 'Unauthorized - Invalid token' });
    }
}

/**
 * GET /api/hospital/analytics/stream
 * Server-Sent Events endpoint for real-time analytics updates
 * Note: SSE doesn't support custom headers, so token can be passed as query param
 */
router.get(
    '/',
    authenticateSSE,
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = (req as any).user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            // Get hospital user membership
            const hospitalContext = await requireHospitalSession(userId);
            const { hospitalId } = hospitalContext;

            const startDateParam = req.query.startDate as string;
            const endDateParam = req.query.endDate as string;
            const timeRange = (req.query.range as string) || '30d';

            // Calculate date range based on timeRange or provided dates
            let startDate: Date;
            let endDate: Date = endOfDay(new Date());

            if (startDateParam && endDateParam) {
                startDate = startOfDay(new Date(startDateParam));
                endDate = endOfDay(new Date(endDateParam));
            } else {
                // Default to timeRange
                const daysMap: Record<string, number> = {
                    '7d': 7,
                    '30d': 30,
                    '90d': 90,
                    '1y': 365,
                    all: 3650, // ~10 years
                };
                const days = daysMap[timeRange] || 30;
                startDate = subMonths(new Date(), days / 30);
            }

            // Set SSE headers
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');

            let lastUpdateTime = new Date();

            // Send initial connection message
            const sendEvent = (data: any) => {
                const message = `data: ${JSON.stringify(data)}\n\n`;
                res.write(message);
            };

            sendEvent({ type: 'connected', message: 'Analytics stream connected' });

            // Function to fetch and send analytics updates
            const fetchAndSendAnalytics = async () => {
                try {
                    // Check for new data since last update
                    const newAssignments = await prisma.caseHospitalAssignment.findMany({
                        where: {
                            hospitalId,
                            createdAt: {
                                gte: startDate,
                                lte: endDate,
                                gt: lastUpdateTime,
                            },
                        },
                        include: {
                            case: {
                                include: {
                                    quotes: {
                                        where: { hospitalId },
                                    },
                                    patient: {
                                        select: { country: true },
                                    },
                                },
                            },
                        },
                        take: 10,
                    });

                    // Check for new quotes
                    const newQuotes = await prisma.quote.findMany({
                        where: {
                            hospitalId,
                            updatedAt: {
                                gt: lastUpdateTime,
                            },
                        },
                        take: 10,
                    });

                    // Check for new payments
                    const newPayments = await prisma.payment.findMany({
                        where: {
                            case: {
                                hospitalAssignments: {
                                    some: {
                                        hospitalId,
                                    },
                                },
                            },
                            updatedAt: {
                                gt: lastUpdateTime,
                            },
                        },
                        take: 10,
                    });

                    // If there are updates, fetch full analytics and send
                    if (newAssignments.length > 0 || newQuotes.length > 0 || newPayments.length > 0) {
                        // Fetch complete analytics data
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
                                            select: { country: true },
                                        },
                                    },
                                },
                            },
                        });

                        // Calculate analytics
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

                        const statusDistribution = assignments.reduce(
                            (acc, a) => {
                                acc[a.status] = (acc[a.status] || 0) + 1;
                                return acc;
                            },
                            {} as Record<string, number>
                        );

                        const patientCountries = assignments.reduce(
                            (acc, a) => {
                                const country = a.case.patient?.country || 'Unknown';
                                acc[country] = (acc[country] || 0) + 1;
                                return acc;
                            },
                            {} as Record<string, number>
                        );

                        const treatmentTypes = assignments.reduce(
                            (acc, a) => {
                                const type = a.case.treatmentType || 'Unknown';
                                acc[type] = (acc[type] || 0) + 1;
                                return acc;
                            },
                            {} as Record<string, number>
                        );

                        const averageQuoteValue =
                            acceptedQuotes.length > 0 ? totalRevenue / acceptedQuotes.length : 0;

                        // Send analytics update
                        sendEvent({
                            type: 'analytics',
                            data: {
                                summary: {
                                    totalCases: assignments.length,
                                    totalQuotes: quotes.length,
                                    acceptedQuotes: acceptedQuotes.length,
                                    pendingQuotes: pendingQuotes.length,
                                    rejectedQuotes: rejectedQuotes.length,
                                    quoteConversionRate: parseFloat(quoteConversionRate.toFixed(2)),
                                    totalRevenue: parseFloat(totalRevenue.toFixed(2)),
                                    averageQuoteValue: parseFloat(averageQuoteValue.toFixed(2)),
                                },
                                statusDistribution,
                                patientCountries: Object.entries(patientCountries)
                                    .map(([name, value]) => ({ name, value }))
                                    .sort((a, b) => b.value - a.value)
                                    .slice(0, 10),
                                treatmentTypes: Object.entries(treatmentTypes)
                                    .map(([name, value]) => ({ name, value }))
                                    .sort((a, b) => b.value - a.value)
                                    .slice(0, 10),
                                timestamp: new Date().toISOString(),
                            },
                        });

                        lastUpdateTime = new Date();
                    }

                    // Send heartbeat
                    sendEvent({ type: 'heartbeat', timestamp: new Date().toISOString() });
                } catch (error) {
                    console.error('Error in analytics stream:', error);
                    sendEvent({ type: 'error', message: 'Failed to fetch analytics' });
                }
            };

            // Initial fetch
            await fetchAndSendAnalytics();

            // Poll for updates every 10 seconds
            const pollInterval = setInterval(fetchAndSendAnalytics, 10000);

            // Cleanup on close
            req.on('close', () => {
                clearInterval(pollInterval);
                res.end();
            });
        } catch (error: any) {
            console.error('Error creating analytics stream:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
