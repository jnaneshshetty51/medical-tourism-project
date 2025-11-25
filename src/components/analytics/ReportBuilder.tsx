'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import * as XLSX from 'xlsx';

export function ReportBuilder() {
    const [loading, setLoading] = useState(false);
    const [reportType, setReportType] = useState('revenue');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const handleExport = async () => {
        setLoading(true);
        try {
            // Fetch data based on type and dates
            // For MVP, we'll fetch the main analytics data and filter client-side or use specific endpoints
            // Reusing the main analytics endpoint for simplicity
            const params = new URLSearchParams();
            if (startDate) params.append('startDate', startDate);
            if (endDate) params.append('endDate', endDate);

            const res = await fetch(`/api/admin/analytics?${params.toString()}`);
            const data = await res.json();

            let exportData: any[] = [];
            let fileName = `report-${reportType}-${new Date().toISOString().split('T')[0]}.xlsx`;

            if (reportType === 'revenue') {
                exportData = data.revenueData;
            } else if (reportType === 'patients') {
                exportData = data.acquisitionData;
            } else if (reportType === 'treatments') {
                exportData = data.treatmentData;
            }

            if (exportData.length === 0) {
                alert('No data to export for selected range.');
                return;
            }

            const ws = XLSX.utils.json_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Report');
            XLSX.writeFile(wb, fileName);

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
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    >
                        <option value="revenue">Revenue Report</option>
                        <option value="patients">Patient Acquisition</option>
                        <option value="treatments">Treatment Trends</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    />
                </div>
                <button
                    onClick={handleExport}
                    disabled={loading}
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                    <Download className="w-4 h-4" />
                    {loading ? 'Exporting...' : 'Export CSV'}
                </button>
            </div>
        </div>
    );
}
