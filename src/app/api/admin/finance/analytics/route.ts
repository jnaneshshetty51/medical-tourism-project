import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const timeRange = searchParams.get('range') || '30d';

        const now = new Date();
        now.setHours(23, 59, 59, 999);

        let startDate: Date;
        let endDate: Date = now;

        switch (timeRange) {
            case 'today':
                startDate = new Date(now);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '7d':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '30d':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case '90d':
                startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'mtd':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'ytd':
                startDate = new Date(now.getFullYear(), 0, 1);
                startDate.setHours(0, 0, 0, 0);
                break;
            default:
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                startDate.setHours(0, 0, 0, 0);
        }

        // Fetch all successful payments with related data
        const payments = await prisma.payment.findMany({
            where: {
                status: 'SUCCESS',
                createdAt: { gte: startDate, lte: endDate },
            },
            include: {
                case: {
                    include: {
                        treatmentType: true,
                        destinationCity: true,
                        hospitalAssignments: {
                            include: {
                                hospital: {
                                    select: {
                                        id: true,
                                        name: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        // 1. Revenue Breakdown by Treatment Type
        const revenueByTreatment: Record<string, number> = {};
        payments.forEach((p) => {
            const treatment = p.case.treatmentType || 'Unknown';
            revenueByTreatment[treatment] = (revenueByTreatment[treatment] || 0) + p.amount;
        });

        // 2. Revenue Breakdown by Destination
        const revenueByDestination: Record<string, number> = {};
        payments.forEach((p) => {
            const destination = p.case.destinationCity || 'Unknown';
            revenueByDestination[destination] = (revenueByDestination[destination] || 0) + p.amount;
        });

        // 3. Revenue Breakdown by Hospital
        const revenueByHospital: Record<string, { name: string; revenue: number }> = {};
        payments.forEach((p) => {
            if (p.case.hospitalAssignments && p.case.hospitalAssignments.length > 0) {
                p.case.hospitalAssignments.forEach((assignment) => {
                    const hospitalId = assignment.hospital.id;
                    const hospitalName = assignment.hospital.name;
                    if (!revenueByHospital[hospitalId]) {
                        revenueByHospital[hospitalId] = { name: hospitalName, revenue: 0 };
                    }
                    revenueByHospital[hospitalId].revenue += p.amount;
                });
            }
        });

        // 4. Payment Method Distribution
        // Check if method is stored in Payment model, otherwise use description or gateway data
        const paymentMethodDistribution: Record<string, number> = {
            Card: 0,
            UPI: 0,
            'Net Banking': 0,
            Wallet: 0,
            Other: 0,
        };

        payments.forEach((p) => {
            // Try to get method from payment record (if stored)
            // Otherwise, try to infer from description or gateway metadata
            let method = (p as any).method;
            
            if (!method && p.description) {
                // Try to extract method from description
                const desc = p.description.toLowerCase();
                if (desc.includes('card') || desc.includes('credit') || desc.includes('debit')) {
                    method = 'Card';
                } else if (desc.includes('upi')) {
                    method = 'UPI';
                } else if (desc.includes('netbanking') || desc.includes('net banking')) {
                    method = 'Net Banking';
                } else if (desc.includes('wallet')) {
                    method = 'Wallet';
                }
            }

            method = method || 'Other';
            
            // Normalize method names
            if (method.toLowerCase().includes('card')) method = 'Card';
            else if (method.toLowerCase().includes('upi')) method = 'UPI';
            else if (method.toLowerCase().includes('net') || method.toLowerCase().includes('banking')) method = 'Net Banking';
            else if (method.toLowerCase().includes('wallet')) method = 'Wallet';
            
            if (paymentMethodDistribution[method] !== undefined) {
                paymentMethodDistribution[method] += p.amount;
            } else {
                paymentMethodDistribution['Other'] += p.amount;
            }
        });

        // 5. Partial Payment Tracking
        // Group payments by case to identify partial payments
        const casePayments = new Map<string, any[]>();
        payments.forEach((p) => {
            if (!casePayments.has(p.caseId)) {
                casePayments.set(p.caseId, []);
            }
            casePayments.get(p.caseId)!.push(p);
        });

        const partialPaymentCases: any[] = [];
        const installmentData: {
            totalInstallments: number;
            completedInstallments: number;
            totalAmount: number;
            paidAmount: number;
        } = {
            totalInstallments: 0,
            completedInstallments: 0,
            totalAmount: 0,
            paidAmount: 0,
        };

        casePayments.forEach((casePays, caseId) => {
            if (casePays.length > 1) {
                const totalPaid = casePays.reduce((sum, p) => sum + p.amount, 0);
                const firstPayment = casePays[0];
                const lastPayment = casePays[casePays.length - 1];

                partialPaymentCases.push({
                    caseId,
                    paymentCount: casePays.length,
                    totalPaid,
                    firstPaymentDate: firstPayment.createdAt,
                    lastPaymentDate: lastPayment.createdAt,
                });

                installmentData.totalInstallments += casePays.length;
                installmentData.completedInstallments += casePays.length;
                installmentData.totalAmount += totalPaid;
                installmentData.paidAmount += totalPaid;
            }
        });

        // 6. Refund Analytics
        const refunds = await prisma.refund.findMany({
            where: {
                createdAt: { gte: startDate, lte: endDate },
            },
            include: {
                payment: {
                    include: {
                        case: {
                            select: {
                                treatmentType: true,
                            },
                        },
                    },
                },
            },
        });

        const refundByReason: Record<string, { count: number; amount: number }> = {};
        const refundTrends: { date: string; amount: number; count: number }[] = [];
        const refundStatusBreakdown: Record<string, number> = {
            PENDING: 0,
            PROCESSED: 0,
            FAILED: 0,
        };

        refunds.forEach((r) => {
            const reason = r.reason || 'No reason provided';
            if (!refundByReason[reason]) {
                refundByReason[reason] = { count: 0, amount: 0 };
            }
            refundByReason[reason].count++;
            refundByReason[reason].amount += r.amount;

            refundStatusBreakdown[r.status] = (refundStatusBreakdown[r.status] || 0) + 1;

            // Group by date for trends
            const dateKey = r.createdAt.toISOString().split('T')[0];
            const existing = refundTrends.find((t) => t.date === dateKey);
            if (existing) {
                existing.amount += r.amount;
                existing.count++;
            } else {
                refundTrends.push({ date: dateKey, amount: r.amount, count: 1 });
            }
        });

        refundTrends.sort((a, b) => a.date.localeCompare(b.date));

        // 7. Outstanding Payments (Aging Analysis)
        const outstandingPayments = await prisma.payment.findMany({
            where: {
                status: 'PENDING',
            },
            include: {
                case: {
                    select: {
                        id: true,
                        treatmentType: true,
                        patient: {
                            include: {
                                user: {
                                    select: {
                                        name: true,
                                        email: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        const nowTime = now.getTime();
        const agingBuckets = {
            '0-30': { count: 0, amount: 0 },
            '31-60': { count: 0, amount: 0 },
            '61-90': { count: 0, amount: 0 },
            '90+': { count: 0, amount: 0 },
        };

        outstandingPayments.forEach((p) => {
            const daysOld = Math.floor((nowTime - p.createdAt.getTime()) / (1000 * 60 * 60 * 24));
            if (daysOld <= 30) {
                agingBuckets['0-30'].count++;
                agingBuckets['0-30'].amount += p.amount;
            } else if (daysOld <= 60) {
                agingBuckets['31-60'].count++;
                agingBuckets['31-60'].amount += p.amount;
            } else if (daysOld <= 90) {
                agingBuckets['61-90'].count++;
                agingBuckets['61-90'].amount += p.amount;
            } else {
                agingBuckets['90+'].count++;
                agingBuckets['90+'].amount += p.amount;
            }
        });

        // 8. Revenue Forecasting
        // Calculate average monthly revenue and project forward
        const monthlyRevenue: { month: string; revenue: number }[] = [];
        const monthMap = new Map<string, number>();

        payments.forEach((p) => {
            const monthKey = p.createdAt.toISOString().substring(0, 7); // YYYY-MM
            monthMap.set(monthKey, (monthMap.get(monthKey) || 0) + p.amount);
        });

        monthMap.forEach((revenue, month) => {
            monthlyRevenue.push({ month, revenue });
        });

        monthlyRevenue.sort((a, b) => a.month.localeCompare(b.month));

        // Simple linear regression for forecasting
        let forecast: { month: string; projected: number }[] = [];
        if (monthlyRevenue.length >= 2) {
            const n = monthlyRevenue.length;
            const sumX = monthlyRevenue.reduce((sum, _, i) => sum + i, 0);
            const sumY = monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0);
            const sumXY = monthlyRevenue.reduce((sum, m, i) => sum + i * m.revenue, 0);
            const sumX2 = monthlyRevenue.reduce((sum, _, i) => sum + i * i, 0);

            const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
            const intercept = (sumY - slope * sumX) / n;

            // Project next 6 months
            for (let i = 0; i < 6; i++) {
                const monthIndex = n + i;
                const projected = slope * monthIndex + intercept;
                const nextDate = new Date(monthlyRevenue[monthlyRevenue.length - 1].month + '-01');
                nextDate.setMonth(nextDate.getMonth() + i + 1);
                const monthKey = nextDate.toISOString().substring(0, 7);

                forecast.push({
                    month: monthKey,
                    projected: Math.max(0, projected), // Ensure non-negative
                });
            }
        }

        return NextResponse.json({
            timeRange,
            period: {
                start: startDate.toISOString(),
                end: endDate.toISOString(),
            },
            revenueBreakdown: {
                byTreatment: Object.entries(revenueByTreatment).map(([treatment, revenue]) => ({
                    treatment,
                    revenue,
                })),
                byDestination: Object.entries(revenueByDestination).map(([destination, revenue]) => ({
                    destination,
                    revenue,
                })),
                byHospital: Object.entries(revenueByHospital).map(([id, data]) => ({
                    hospitalId: id,
                    hospitalName: data.name,
                    revenue: data.revenue,
                })),
            },
            paymentMethodDistribution: Object.entries(paymentMethodDistribution).map(([method, amount]) => ({
                method,
                amount,
                percentage: payments.length > 0 ? (amount / payments.reduce((sum, p) => sum + p.amount, 0)) * 100 : 0,
            })),
            partialPayments: {
                casesWithPartialPayments: partialPaymentCases.length,
                totalInstallmentCases: partialPaymentCases.length,
                installmentData,
                recentPartialPayments: partialPaymentCases.slice(0, 10),
            },
            refundAnalytics: {
                totalRefunds: refunds.length,
                totalRefundAmount: refunds.reduce((sum, r) => sum + r.amount, 0),
                byReason: Object.entries(refundByReason).map(([reason, data]) => ({
                    reason,
                    count: data.count,
                    amount: data.amount,
                })),
                trends: refundTrends,
                statusBreakdown: refundStatusBreakdown,
            },
            outstandingPayments: {
                total: outstandingPayments.length,
                totalAmount: outstandingPayments.reduce((sum, p) => sum + p.amount, 0),
                agingAnalysis: agingBuckets,
                recentOutstanding: outstandingPayments
                    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
                    .slice(0, 10)
                    .map((p) => ({
                        id: p.id,
                        caseId: p.caseId,
                        amount: p.amount,
                        daysOld: Math.floor((nowTime - p.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
                        patientName: p.case.patient?.user?.name || 'Unknown',
                        treatmentType: p.case.treatmentType || 'N/A',
                    })),
            },
            revenueForecast: {
                historical: monthlyRevenue,
                forecast,
                averageMonthlyRevenue:
                    monthlyRevenue.length > 0
                        ? monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0) / monthlyRevenue.length
                        : 0,
            },
        });
    } catch (error) {
        console.error('Error fetching financial analytics:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

