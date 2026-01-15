import { Router, Response } from 'express';
import { authenticate, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import * as XLSX from 'xlsx';

const router = Router();

/**
 * POST /api/hospital/reports/custom/export
 * Export custom report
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

            const { report, format } = req.body;

            if (format === 'excel') {
                const workbook = XLSX.utils.book_new();

                // Create a summary sheet
                const summaryData = [
                    ['Custom Report'],
                    ['Name:', report.name],
                    ['Generated At:', report.generatedAt],
                    ['Date Range:', `${report.dateRange.start} to ${report.dateRange.end}`],
                    [],
                ];

                const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
                XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

                // Create a sheet for each section
                report.sections.forEach((section: any, index: number) => {
                    let sheetData: any[][] = [];

                    if (section.type === 'table' && section.tableData) {
                        sheetData = [
                            ['Metric', 'Value'],
                            ...section.tableData.map((row: any) => [row.metric, row.value]),
                        ];
                    } else if (section.type === 'summary' && section.summary) {
                        sheetData = [
                            ['Metric', 'Value'],
                            ...section.summary.map((item: any) => [item.label, item.value]),
                        ];
                    } else if (section.type === 'chart' && section.chartData) {
                        sheetData = [
                            ['Label', 'Value'],
                            ...section.chartData.labels.map((label: string, i: number) => [
                                label,
                                section.chartData.datasets[i],
                            ]),
                        ];
                    }

                    if (sheetData.length > 0) {
                        const sheet = XLSX.utils.aoa_to_sheet(sheetData);
                        XLSX.utils.book_append_sheet(
                            workbook,
                            sheet,
                            section.title.substring(0, 31) || `Section ${index + 1}`
                        );
                    }
                });

                const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
                res.setHeader(
                    'Content-Type',
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                );
                res.setHeader(
                    'Content-Disposition',
                    `attachment; filename="${report.name || 'custom-report'}.xlsx"`
                );
                return res.send(buffer);
            } else if (format === 'pdf') {
                // For PDF, return JSON for now (can be enhanced with PDF library)
                return res.status(501).json({
                    error: 'PDF export not yet implemented. Please use Excel or JSON export.',
                });
            } else {
                // JSON export
                return res.json(report);
            }
        } catch (error: any) {
            console.error('Error exporting custom report:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }
);

export default router;
