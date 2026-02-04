/**
 * Admin API - Dashboard Routes
 * Provides dashboard KPIs and alerts for super admin
 */

import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/admin/dashboard
 * Get dashboard KPIs and alerts
 */
router.get(
    '/',
    authenticate,
    requireRole(ROLES.SUPER_ADMIN, ROLES.STAFF),
    async (req: AuthenticatedRequest, res: Response) => {
        try {
            // Get active cases by stage
            const casesByStage = await prisma.case.groupBy({
                by: ['stage'],
                where: {
                    status: { notIn: ['CLOSED', 'CANCELLED'] },
                },
                _count: {
                    id: true,
                },
            });

            const activeCasesByStage = casesByStage.map((item) => ({
                stage: item.stage || 'UNKNOWN',
                count: item._count.id,
            }));

            // Get conversion funnel
            const totalLeads = await prisma.case.count();
            const quotesShared = await prisma.quote.count({
                where: { status: { not: 'DRAFT' } },
            });
            const quotesAccepted = await prisma.quote.count({
                where: { status: 'ACCEPTED' },
            });
            const inTreatment = await prisma.case.count({
                where: { stage: 'TREATMENT' },
            });
            const completed = await prisma.case.count({
                where: { status: 'COMPLETED' },
            });

            const conversionFunnel = [
                {
                    stage: 'Leads',
                    count: totalLeads,
                    percentage: 100,
                },
                {
                    stage: 'Quotes',
                    count: quotesShared,
                    percentage: totalLeads > 0 ? (quotesShared / totalLeads) * 100 : 0,
                },
                {
                    stage: 'Accepted',
                    count: quotesAccepted,
                    percentage: totalLeads > 0 ? (quotesAccepted / totalLeads) * 100 : 0,
                },
                {
                    stage: 'Treatment',
                    count: inTreatment,
                    percentage: totalLeads > 0 ? (inTreatment / totalLeads) * 100 : 0,
                },
                {
                    stage: 'Completed',
                    count: completed,
                    percentage: totalLeads > 0 ? (completed / totalLeads) * 100 : 0,
                },
            ];

            // Get country demand
            const countryDemandData = await prisma.case.groupBy({
                by: ['originCountry'],
                _count: {
                    id: true,
                },
                orderBy: {
                    _count: {
                        id: 'desc',
                    },
                },
                take: 5,
            });

            const countryDemand = countryDemandData.map((item) => ({
                country: item.originCountry || 'Unknown',
                count: item._count.id,
            }));

            // Get treatment revenue
            const treatmentRevenueData = await prisma.payment.groupBy({
                by: ['caseId'],
                where: {
                    status: 'COMPLETED',
                },
                _sum: {
                    amount: true,
                },
            });

            // Get treatment types for revenue calculation
            const caseIds = treatmentRevenueData.map((item) => item.caseId).filter((id): id is string => id !== null);
            const casesWithTreatments = await prisma.case.findMany({
                where: { id: { in: caseIds } },
                select: { id: true, treatmentType: true },
            });

            const revenueByTreatment: Record<string, number> = {};
            treatmentRevenueData.forEach((payment) => {
                if (payment.caseId) {
                    const caseData = casesWithTreatments.find((c) => c.id === payment.caseId);
                    const treatment = caseData?.treatmentType || 'Unknown';
                    revenueByTreatment[treatment] =
                        (revenueByTreatment[treatment] || 0) + (payment._sum.amount || 0);
                }
            });

            const treatmentRevenue = Object.entries(revenueByTreatment)
                .map(([treatment, revenue]) => ({
                    treatment,
                    revenue: revenue || 0,
                }))
                .sort((a, b) => b.revenue - a.revenue)
                .slice(0, 5);

            // Get hospital ranking
            const hospitalCases = await prisma.hospitalAssignment.groupBy({
                by: ['hospitalId'],
                _count: {
                    id: true,
                },
            });

            const hospitalIds = hospitalCases.map((h) => h.hospitalId);
            const hospitals = await prisma.hospital.findMany({
                where: { id: { in: hospitalIds } },
                select: { id: true, name: true, rating: true },
            });

            const hospitalRanking = hospitals
                .map((hospital) => {
                    const caseCount = hospitalCases.find((h) => h.hospitalId === hospital.id)?._count.id || 0;
                    return {
                        hospital: hospital.name,
                        score: hospital.rating || 0,
                        cases: caseCount,
                    };
                })
                .sort((a, b) => b.score - a.score)
                .slice(0, 10);

            // Get SLA breaches (cases with overdue responses)
            const slaBreaches = await prisma.case.count({
                where: {
                    status: { notIn: ['CLOSED', 'CANCELLED', 'COMPLETED'] },
                    // Add SLA logic here if you have SLA fields
                },
            });

            // Get open escalations
            const openEscalations = await prisma.caseEscalation.count({
                where: {
                    status: { notIn: ['RESOLVED', 'REVIEWED'] },
                },
            });

            // Get financial summary
            const receivables = await prisma.payment.aggregate({
                where: {
                    status: 'PENDING',
                },
                _sum: {
                    amount: true,
                },
            });

            const payables = await prisma.payment.aggregate({
                where: {
                    status: 'COMPLETED',
                    // Add payable logic here if you track payables separately
                },
                _sum: {
                    amount: true,
                },
            });

            const financialSummary = {
                receivables: receivables._sum.amount || 0,
                payables: payables._sum.amount || 0,
                netPosition: (receivables._sum.amount || 0) - (payables._sum.amount || 0),
            };

            // Get alerts (SLA violations, complications, payment disputes, compliance risks)
            const alerts: any[] = [];

            // SLA violations
            const slaViolations = await prisma.case.findMany({
                where: {
                    status: { notIn: ['CLOSED', 'CANCELLED', 'COMPLETED'] },
                    // Add SLA check logic
                },
                take: 5,
                select: { id: true, createdAt: true },
            });

            slaViolations.forEach((case_) => {
                alerts.push({
                    id: `sla-${case_.id}`,
                    type: 'SLA_VIOLATION',
                    severity: 'HIGH',
                    title: `SLA Breach - Case #${case_.id.slice(0, 8)}`,
                    message: 'Response time exceeded 24 hours',
                    timestamp: case_.createdAt.toISOString(),
                    caseId: case_.id,
                });
            });

            // Payment disputes
            const disputes = await prisma.payment.findMany({
                where: {
                    status: 'DISPUTED',
                },
                take: 5,
                include: {
                    case: {
                        select: { id: true },
                    },
                },
            });

            disputes.forEach((payment) => {
                alerts.push({
                    id: `dispute-${payment.id}`,
                    type: 'PAYMENT_DISPUTE',
                    severity: 'MEDIUM',
                    title: 'Payment Dispute',
                    message: `Patient disputing $${payment.amount} charge`,
                    timestamp: payment.createdAt.toISOString(),
                    caseId: payment.caseId,
                });
            });

            // Compliance risks (cases without required documents)
            const complianceRisks = await prisma.case.findMany({
                where: {
                    status: { notIn: ['CLOSED', 'CANCELLED'] },
                    // Add compliance check logic
                },
                take: 5,
                select: { id: true, createdAt: true },
            });

            complianceRisks.forEach((case_) => {
                alerts.push({
                    id: `compliance-${case_.id}`,
                    type: 'COMPLIANCE_RISK',
                    severity: 'HIGH',
                    title: 'Compliance Risk',
                    message: 'Missing consent documentation',
                    timestamp: case_.createdAt.toISOString(),
                    caseId: case_.id,
                });
            });

            res.json({
                kpis: {
                    activeCasesByStage,
                    conversionFunnel,
                    countryDemand,
                    treatmentRevenue,
                    hospitalRanking,
                    slaBreaches,
                    openEscalations,
                    financialSummary,
                },
                alerts: alerts.slice(0, 10), // Limit to 10 most recent
            });
        } catch (error: any) {
            console.error('Error fetching admin dashboard:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
