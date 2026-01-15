import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { prisma, requireHospitalSession } from '@medical-tourism-project/shared-utilities';

const router = Router();

/**
 * GET /api/hospital/reports
 * Get reports data
 */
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
            const { hospitalId } = hospitalContext;

            const reportType = (req.query.type as string) || 'summary';
            const startDate = req.query.startDate as string;
            const endDate = req.query.endDate as string;
            const format = (req.query.format as string) || 'json';

            const dateFilter: any = {};
            if (startDate) dateFilter.gte = new Date(startDate);
            if (endDate) dateFilter.lte = new Date(endDate);

            // Get hospital's cases
            const assignments = await prisma.caseHospitalAssignment.findMany({
                where: { hospitalId },
                select: { caseId: true },
            });

            const caseIds = assignments.map((a) => a.caseId);

            let reportData: any = {};

            switch (reportType) {
                case 'cases':
                    reportData = await generateCasesReport(caseIds, dateFilter);
                    break;
                case 'quotes':
                    reportData = await generateQuotesReport(caseIds, dateFilter);
                    break;
                case 'payments':
                    reportData = await generatePaymentsReport(caseIds, dateFilter);
                    break;
                case 'summary':
                default:
                    reportData = await generateSummaryReport(caseIds, dateFilter);
                    break;
            }

            if (format === 'csv') {
                const csv = convertToCSV(reportData);
                res.setHeader('Content-Type', 'text/csv');
                res.setHeader(
                    'Content-Disposition',
                    `attachment; filename="report-${reportType}-${Date.now()}.csv"`
                );
                return res.send(csv);
            }

            if (format === 'excel') {
                // For Excel, return JSON for now (can be enhanced with exceljs)
                return res.json({ reportData, format: 'excel' });
            }

            return res.json({ reportData });
        } catch (error: any) {
            console.error('Error generating report:', error);
            return res.status(500).json({ error: 'Failed to generate report' });
        }
    }
);

async function generateSummaryReport(caseIds: string[], dateFilter: any) {
    const [cases, quotes, payments] = await Promise.all([
        prisma.case.findMany({
            where: { id: { in: caseIds }, createdAt: dateFilter },
            select: { id: true, status: true, createdAt: true },
        }),
        prisma.quote.findMany({
            where: { caseId: { in: caseIds }, createdAt: dateFilter },
            select: { id: true, status: true, costMin: true, costMax: true },
        }),
        prisma.payment.findMany({
            where: { caseId: { in: caseIds }, createdAt: dateFilter },
            select: { id: true, amount: true, status: true },
        }),
    ]);

    return {
        cases: {
            total: cases.length,
            byStatus: cases.reduce((acc: any, c) => {
                acc[c.status] = (acc[c.status] || 0) + 1;
                return acc;
            }, {}),
        },
        quotes: {
            total: quotes.length,
            totalValue: quotes.reduce((sum, q) => sum + (q.costMax || 0), 0),
            accepted: quotes.filter((q) => q.status === 'ACCEPTED').length,
        },
        payments: {
            total: payments.length,
            totalAmount: payments
                .filter((p) => p.status === 'SUCCESS')
                .reduce((sum, p) => sum + p.amount, 0),
            pending: payments.filter((p) => p.status === 'PENDING').length,
        },
    };
}

async function generateCasesReport(caseIds: string[], dateFilter: any) {
    const cases = await prisma.case.findMany({
        where: { id: { in: caseIds }, createdAt: dateFilter },
        include: {
            patient: { select: { name: true, email: true } },
        },
    });

    return cases.map((c) => ({
        id: c.id,
        patient: c.patient.name,
        treatment: c.treatmentType,
        status: c.status,
        createdAt: c.createdAt,
    }));
}

async function generateQuotesReport(caseIds: string[], dateFilter: any) {
    const quotes = await prisma.quote.findMany({
        where: { caseId: { in: caseIds }, createdAt: dateFilter },
        include: {
            case: { select: { treatmentType: true } },
        },
    });

    return quotes.map((q) => ({
        id: q.id,
        treatment: q.case.treatmentType,
        amount: q.costMax,
        status: q.status,
        createdAt: q.createdAt,
    }));
}

async function generatePaymentsReport(caseIds: string[], dateFilter: any) {
    const payments = await prisma.payment.findMany({
        where: { caseId: { in: caseIds }, createdAt: dateFilter },
        include: {
            case: { select: { treatmentType: true } },
        },
    });

    return payments.map((p) => ({
        id: p.id,
        amount: p.amount,
        status: p.status,
        createdAt: p.createdAt,
    }));
}

function convertToCSV(data: any): string {
    // Simple CSV conversion
    if (Array.isArray(data)) {
        if (data.length === 0) return '';
        const headers = Object.keys(data[0]).join(',');
        const rows = data.map((row) => Object.values(row).join(','));
        return [headers, ...rows].join('\n');
    }
    return JSON.stringify(data);
}

export default router;
