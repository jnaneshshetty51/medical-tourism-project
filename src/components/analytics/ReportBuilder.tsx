'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export function ReportBuilder() {
    const [loading, setLoading] = useState(false);
    const [reportType, setReportType] = useState('revenue');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const [exportFormat, setExportFormat] = useState<'excel' | 'pdf'>('excel');

    const handleExport = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (startDate) params.append('startDate', startDate);
            if (endDate) params.append('endDate', endDate);

            const res = await fetch(`/api/admin/analytics?${params.toString()}`);
            const data = await res.json();

            let exportData: any[] = [];
            let fileName = `report-${reportType}-${new Date().toISOString().split('T')[0]}`;

            if (reportType === 'revenue') {
                exportData = (data.revenueData || []).map((item: any) => ({
                    Date: new Date(item.date).toLocaleDateString(),
                    Revenue: parseFloat(item.amount.toFixed(2)),
                    Currency: 'USD',
                }));
            } else if (reportType === 'patients') {
                exportData = (data.acquisitionData || []).map((item: any) => ({
                    Date: new Date(item.date).toLocaleDateString(),
                    Patients: item.count,
                }));
            } else if (reportType === 'treatments') {
                const total = (data.treatmentData || []).reduce((sum: number, item: any) => sum + item.value, 0);
                exportData = (data.treatmentData || []).map((item: any) => ({
                    Treatment: item.name,
                    Cases: item.value,
                    Percentage: `${((item.value / total) * 100).toFixed(2)}%`,
                    Revenue: data.revenueByTreatment?.find((r: any) => r.treatment === item.name)?.revenue || 'N/A',
                }));
            } else if (reportType === 'destinations') {
                const total = (data.destinationData || []).reduce((sum: number, item: any) => sum + item.value, 0);
                exportData = (data.destinationData || []).map((item: any) => ({
                    Destination: item.name,
                    Cases: item.value,
                    Percentage: `${((item.value / total) * 100).toFixed(2)}%`,
                    Revenue: data.revenueByDestination?.find((r: any) => r.destination === item.name)?.revenue || 'N/A',
                }));
            } else if (reportType === 'quotes' && data.summary?.quoteStats) {
                exportData = [
                    {
                        Total_Quotes: data.summary.quoteStats.total,
                        Accepted: data.summary.quoteStats.accepted,
                        Rejected: data.summary.quoteStats.rejected,
                        Pending: data.summary.quoteStats.pending,
                        Conversion_Rate: `${data.summary.quoteStats.conversionRate}%`,
                        Average_Quote_Amount: `$${data.summary.quoteStats.averageQuoteAmount}`,
                    }
                ];
            } else if (reportType === 'payments' && data.summary?.paymentStats) {
                exportData = [
                    {
                        Total_Payments: data.summary.paymentStats.total,
                        Successful: data.summary.paymentStats.successful,
                        Pending: data.summary.paymentStats.pending,
                        Failed: data.summary.paymentStats.failed,
                        Total_Revenue: `$${data.summary.paymentStats.totalRevenue}`,
                        Average_Payment: `$${data.summary.paymentStats.averagePaymentAmount}`,
                    }
                ];
            }

            if (exportData.length === 0) {
                alert('No data to export for selected range.');
                return;
            }

            if (exportFormat === 'pdf') {
                const doc = new jsPDF();
                doc.setFontSize(18);
                doc.text(`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`, 20, 20);
                
                doc.setFontSize(12);
                doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30);
                if (startDate) doc.text(`From: ${new Date(startDate).toLocaleDateString()}`, 20, 40);
                if (endDate) doc.text(`To: ${new Date(endDate).toLocaleDateString()}`, 20, 50);

                const headers = Object.keys(exportData[0]);
                const tableData = exportData.map(row => headers.map(header => row[header]?.toString() || ''));

                (doc as any).autoTable({
                    startY: startDate || endDate ? 60 : 40,
                    head: [headers],
                    body: tableData,
                    theme: 'striped',
                    headStyles: { fillColor: [37, 99, 235] },
                });

                doc.save(`${fileName}.pdf`);
            } else {
                const ws = XLSX.utils.json_to_sheet(exportData);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, 'Report');
                XLSX.writeFile(wb, `${fileName}.xlsx`);
            }

        } catch (error) {
            console.error('Export error:', error);
            alert('Failed to export report.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Custom Reports</h3>
            <div className="flex flex-wrap gap-4 items-end">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Report Type</label>
                    <select
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value)}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light"
                    >
                        <option value="revenue">Revenue Report</option>
                        <option value="patients">Patient Acquisition</option>
                        <option value="treatments">Treatment Trends</option>
                        <option value="destinations">Destination Analytics</option>
                        <option value="quotes">Quote Analytics</option>
                        <option value="payments">Payment Analytics</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Export Format</label>
                    <select
                        value={exportFormat}
                        onChange={(e) => setExportFormat(e.target.value as 'excel' | 'pdf')}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light"
                    >
                        <option value="excel">Excel (XLSX)</option>
                        <option value="pdf">PDF</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light"
                    />
                </div>
                <button
                    onClick={handleExport}
                    disabled={loading}
                    className={`flex items-center gap-2 text-white px-4 py-2 rounded-md disabled:opacity-50 ${
                        exportFormat === 'pdf' 
                            ? 'bg-red-600 hover:bg-red-700' 
                            : 'bg-green-600 hover:bg-green-700'
                    }`}
                >
                    <Download className="w-4 h-4" />
                    {loading ? 'Exporting...' : `Export ${exportFormat === 'pdf' ? 'PDF' : 'Excel'}`}
                </button>
            </div>
        </div>
    );
}
