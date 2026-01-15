'use client';

import { useState, useEffect } from 'react';

import { Download, FileText, TrendingUp, Calendar } from 'lucide-react';
import { buildApiUrl } from '@/lib/api-client';
import { getAuthToken } from '@/lib/api-client';
import styles from './reports.module.css';

export default function HospitalReportsPage() {
    const [reportType, setReportType] = useState('summary');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reportData, setReportData] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Set default date range (last 30 days)
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 30);
        setStartDate(start.toISOString().split('T')[0]);
        setEndDate(end.toISOString().split('T')[0]);
    }, []);

    const generateReport = async (format: string = 'json') => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            params.append('type', reportType);
            params.append('startDate', startDate);
            params.append('endDate', endDate);
            params.append('format', format);

            const url = buildApiUrl(`/api/hospital/reports?${params.toString()}`);
            const token = getAuthToken();
            const res = await fetch(url, {
                headers: token ? { 'Authorization': `Bearer ${token}` } : {},
            });

            if (format === 'csv' || format === 'excel') {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `report-${reportType}-${Date.now()}.${format === 'csv' ? 'csv' : 'xlsx'}`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            } else {
                const data = await res.json();
                setReportData(data.reportData);
            }
        } catch (error) {
            console.error('Error generating report:', error);
            alert('Failed to generate report');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Reports & Export</h1>
                    <p className={styles.pageDescription}>
                        Generate and export reports for your hospital's data.
                    </p>
                </div>
                <a href="/hospital/reports/custom" className={styles.customBuilderLink}>
                    🎨 Custom Report Builder
                </a>
            </div>

            <div className={styles.reportBuilder}>
                <div className={styles.filters}>
                    <div className={styles.filterGroup}>
                        <label>Report Type</label>
                        <select
                            value={reportType}
                            onChange={(e) => setReportType(e.target.value)}
                            className={styles.select}
                        >
                            <option value="summary">Summary Report</option>
                            <option value="cases">Cases Report</option>
                            <option value="quotes">Quotes Report</option>
                            <option value="payments">Payments Report</option>
                        </select>
                    </div>
                    <div className={styles.filterGroup}>
                        <label>Start Date</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className={styles.input}
                        />
                    </div>
                    <div className={styles.filterGroup}>
                        <label>End Date</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className={styles.input}
                        />
                    </div>
                </div>

                <div className={styles.actions}>
                    <button
                        onClick={() => generateReport('json')}
                        disabled={loading}
                        className={styles.button}
                    >
                        <FileText className={styles.icon} />
                        Generate Report
                    </button>
                    <button
                        onClick={() => generateReport('csv')}
                        disabled={loading}
                        className={styles.button}
                    >
                        <Download className={styles.icon} />
                        Export CSV
                    </button>
                    <button
                        onClick={() => generateReport('excel')}
                        disabled={loading}
                        className={styles.button}
                    >
                        <Download className={styles.icon} />
                        Export Excel
                    </button>
                </div>
            </div>

            {reportData && (
                <div className={styles.reportDisplay}>
                    <h2 className={styles.reportTitle}>Report Results</h2>
                    <pre className={styles.reportContent}>
                        {JSON.stringify(reportData, null, 2)}
                    </pre>
                </div>
            )}
        </>
    );
}












