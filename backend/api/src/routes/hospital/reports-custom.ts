import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, requireHospitalSession } from '@medical-tourism-project/shared-utilities';
import { startOfDay, endOfDay } from 'date-fns';

const router = Router();

/**
 * POST /api/hospital/reports/custom
 * Generate custom report
 */
router.post(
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
            const { hospitalId } = hospitalContext;

            const { name, sections, filters } = req.body;

            const startDate = filters.startDate
                ? startOfDay(new Date(filters.startDate))
                : startOfDay(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
            const endDate = filters.endDate ? endOfDay(new Date(filters.endDate)) : endOfDay(new Date());

            // Get hospital assignments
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
                            payments: {
                                where: {
                                    status: { in: ['PAID', 'COMPLETED', 'SUCCESS'] },
                                },
                            },
                        },
                    },
                },
            });

            const quotes = assignments.flatMap((a) => a.case.quotes);
            const payments = assignments.flatMap((a) => a.case.payments);

            // Process each section
            const reportData: any = {
                name,
                generatedAt: new Date().toISOString(),
                dateRange: {
                    start: startDate.toISOString(),
                    end: endDate.toISOString(),
                },
                sections: [],
            };

            for (const section of sections) {
                const sectionData: any = {
                    id: section.id,
                    type: section.type,
                    title: section.title,
                    data: [],
                };

                // Process metrics for this section
                const metricsData: Record<string, any> = {};

                for (const metric of section.metrics) {
                    let value: any;

                    switch (metric.id) {
                        case 'cases.total':
                            value = assignments.length;
                            break;
                        case 'cases.active':
                            value = assignments.filter(
                                (a) => a.status !== 'COMPLETED' && a.status !== 'CLOSED'
                            ).length;
                            break;
                        case 'cases.completed':
                            value = assignments.filter((a) => a.status === 'COMPLETED').length;
                            break;
                        case 'quotes.total':
                            value = quotes.length;
                            break;
                        case 'quotes.accepted':
                            value = quotes.filter((q) => q.status === 'ACCEPTED').length;
                            break;
                        case 'quotes.pending':
                            value = quotes.filter((q) => q.status === 'PENDING').length;
                            break;
                        case 'quotes.rejected':
                            value = quotes.filter((q) => q.status === 'REJECTED').length;
                            break;
                        case 'quotes.conversionRate':
                            value =
                                quotes.length > 0
                                    ? (quotes.filter((q) => q.status === 'ACCEPTED').length / quotes.length) * 100
                                    : 0;
                            break;
                        case 'quotes.avgValue':
                            const acceptedQuotes = quotes.filter((q) => q.status === 'ACCEPTED');
                            value =
                                acceptedQuotes.length > 0
                                    ? acceptedQuotes.reduce((sum, q) => sum + (q.costMin + q.costMax) / 2, 0) /
                                      acceptedQuotes.length
                                    : 0;
                            break;
                        case 'quotes.totalValue':
                            const accepted = quotes.filter((q) => q.status === 'ACCEPTED');
                            value = accepted.reduce((sum, q) => sum + (q.costMin + q.costMax) / 2, 0);
                            break;
                        case 'revenue.total':
                            value = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
                            break;
                        case 'revenue.monthly':
                            const thisMonth = new Date();
                            const monthStart = new Date(thisMonth.getFullYear(), thisMonth.getMonth(), 1);
                            const monthPayments = payments.filter((p) => new Date(p.createdAt) >= monthStart);
                            value = monthPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
                            break;
                        case 'revenue.avgPayment':
                            value =
                                payments.length > 0
                                    ? payments.reduce((sum, p) => sum + (p.amount || 0), 0) / payments.length
                                    : 0;
                            break;
                        case 'revenue.paymentCount':
                            value = payments.length;
                            break;
                        case 'patients.count':
                            value = new Set(assignments.map((a) => a.case.patientId)).size;
                            break;
                        default:
                            value = null;
                    }

                    // Apply grouping if needed
                    if (metric.groupBy && metric.groupBy !== 'none') {
                        // Group data by the selected field
                        const grouped: Record<string, any> = {};
                        assignments.forEach((a) => {
                            let key: string;
                            switch (metric.groupBy) {
                                case 'month':
                                    key = new Date(a.createdAt).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'short',
                                    });
                                    break;
                                case 'week':
                                    const weekStart = new Date(a.createdAt);
                                    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
                                    key = weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                                    break;
                                case 'status':
                                    key = a.status;
                                    break;
                                case 'treatmentType':
                                    key = a.case.treatmentType || 'Unknown';
                                    break;
                                case 'country':
                                    key = a.case.patient?.country || 'Unknown';
                                    break;
                                default:
                                    key = 'All';
                            }
                            if (!grouped[key]) {
                                grouped[key] = { count: 0, value: 0 };
                            }
                            grouped[key].count++;
                            // Calculate value based on metric
                            if (metric.id.includes('revenue')) {
                                const casePayments = a.case.payments || [];
                                grouped[key].value += casePayments.reduce(
                                    (sum: number, p: any) => sum + (p.amount || 0),
                                    0
                                );
                            }
                        });
                        metricsData[metric.id] = {
                            value,
                            grouped: Object.entries(grouped).map(([key, data]) => ({
                                key,
                                ...data,
                            })),
                        };
                    } else {
                        metricsData[metric.id] = { value };
                    }
                }

                sectionData.metrics = metricsData;

                // Format section data based on type
                const metricNames: Record<string, string> = {
                    'cases.total': 'Total Cases',
                    'cases.active': 'Active Cases',
                    'cases.completed': 'Completed Cases',
                    'quotes.total': 'Total Quotes',
                    'quotes.accepted': 'Accepted Quotes',
                    'quotes.pending': 'Pending Quotes',
                    'quotes.rejected': 'Rejected Quotes',
                    'quotes.conversionRate': 'Conversion Rate',
                    'quotes.avgValue': 'Average Quote Value',
                    'quotes.totalValue': 'Total Quote Value',
                    'revenue.total': 'Total Revenue',
                    'revenue.monthly': 'Monthly Revenue',
                    'revenue.avgPayment': 'Average Payment',
                    'revenue.paymentCount': 'Payment Count',
                    'patients.count': 'Patient Count',
                };

                if (section.type === 'table') {
                    sectionData.tableData = Object.entries(metricsData).map(([metricId, data]: [string, any]) => ({
                        metric: metricNames[metricId] || metricId,
                        value: data.value,
                        grouped: data.grouped || null,
                    }));
                } else if (section.type === 'chart') {
                    sectionData.chartData = {
                        type: section.chartType || 'bar',
                        labels: Object.keys(metricsData).map((id) => metricNames[id] || id),
                        datasets: Object.values(metricsData).map((data: any) => data.value),
                    };
                } else if (section.type === 'summary') {
                    sectionData.summary = Object.entries(metricsData).map(([metricId, data]: [string, any]) => ({
                        label: metricNames[metricId] || metricId,
                        value: data.value,
                    }));
                }

                reportData.sections.push(sectionData);
            }

            return res.json(reportData);
        } catch (error: any) {
            console.error('Error generating custom report:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
