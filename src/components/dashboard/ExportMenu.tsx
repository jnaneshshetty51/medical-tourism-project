'use client';

import { useState } from 'react';
import {
    Download,
    FileText,
    FileSpreadsheet,
    Image,
    Loader2,
    CheckCircle2,
} from 'lucide-react';
import styles from './ExportMenu.module.css';

interface ExportMenuProps {
    dashboardData?: any;
    timeRange?: string;
}

export default function ExportMenu({ dashboardData, timeRange = '7d' }: ExportMenuProps) {
    const [exporting, setExporting] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleDashboardExport = async (format: 'pdf' | 'image') => {
        setExporting(`dashboard-${format}`);
        setSuccess(null);

        try {
            if (format === 'pdf') {
                const response = await fetch('/api/admin/export/dashboard', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        dashboardData,
                        format: 'pdf',
                    }),
                });

                if (!response.ok) {
                    throw new Error('Export failed');
                }

                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `dashboard-report-${new Date().toISOString().split('T')[0]}.pdf`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
                setSuccess('Dashboard exported as PDF');
            } else if (format === 'image') {
                // For image export, we'll use html2canvas (would need to be installed)
                // For now, show a message
                alert('Image export requires html2canvas library. Please use PDF export for now.');
                setExporting(null);
                return;
            }
        } catch (error) {
            console.error('Error exporting dashboard:', error);
            alert('Failed to export dashboard. Please try again.');
        } finally {
            setExporting(null);
            setTimeout(() => setSuccess(null), 3000);
        }
    };

    const handleBulkExport = async (dataTypes: string[]) => {
        setExporting('bulk');
        setSuccess(null);

        try {
            const response = await fetch('/api/admin/export/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    dataTypes,
                    format: 'xlsx',
                }),
            });

            if (!response.ok) {
                throw new Error('Export failed');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `bulk-export-${new Date().toISOString().split('T')[0]}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            setSuccess('Bulk data exported successfully');
        } catch (error) {
            console.error('Error exporting bulk data:', error);
            alert('Failed to export data. Please try again.');
        } finally {
            setExporting(null);
            setTimeout(() => setSuccess(null), 3000);
        }
    };

    const handleTemplateExport = async (templateType: string) => {
        setExporting(`template-${templateType}`);
        setSuccess(null);

        try {
            const response = await fetch('/api/admin/reports/templates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    templateType,
                    timeRange,
                    format: 'pdf',
                }),
            });

            if (!response.ok) {
                throw new Error('Export failed');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${templateType}-${new Date().toISOString().split('T')[0]}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            setSuccess(`Report template "${templateType}" exported`);
        } catch (error) {
            console.error('Error exporting template:', error);
            alert('Failed to export report. Please try again.');
        } finally {
            setExporting(null);
            setTimeout(() => setSuccess(null), 3000);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3 className={styles.title}>Export & Reports</h3>
                {success && (
                    <div className={styles.successMessage}>
                        <CheckCircle2 className="w-4 h-4" />
                        {success}
                    </div>
                )}
            </div>

            <div className={styles.sections}>
                {/* Dashboard Export */}
                <div className={styles.section}>
                    <h4 className={styles.sectionTitle}>Dashboard Export</h4>
                    <div className={styles.buttonGroup}>
                        <button
                            onClick={() => handleDashboardExport('pdf')}
                            disabled={exporting !== null}
                            className={styles.exportButton}
                        >
                            {exporting === 'dashboard-pdf' ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <FileText className="w-4 h-4" />
                            )}
                            Export as PDF
                        </button>
                        <button
                            onClick={() => handleDashboardExport('image')}
                            disabled={exporting !== null}
                            className={styles.exportButton}
                        >
                            {exporting === 'dashboard-image' ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Image className="w-4 h-4" />
                            )}
                            Export as Image
                        </button>
                    </div>
                </div>

                {/* Bulk Data Export */}
                <div className={styles.section}>
                    <h4 className={styles.sectionTitle}>Bulk Data Export</h4>
                    <div className={styles.checkboxGroup}>
                        {[
                            { id: 'cases', label: 'Cases' },
                            { id: 'patients', label: 'Patients' },
                            { id: 'payments', label: 'Payments' },
                            { id: 'quotes', label: 'Quotes' },
                            { id: 'appointments', label: 'Appointments' },
                            { id: 'documents', label: 'Documents' },
                        ].map((item) => (
                            <label key={item.id} className={styles.checkboxLabel}>
                                <input
                                    type="checkbox"
                                    id={item.id}
                                    defaultChecked
                                    className={styles.checkbox}
                                />
                                {item.label}
                            </label>
                        ))}
                    </div>
                    <button
                        onClick={() => {
                            const checkboxes = document.querySelectorAll<HTMLInputElement>(
                                'input[type="checkbox"]:checked'
                            );
                            const selected = Array.from(checkboxes).map((cb) => cb.id);
                            if (selected.length > 0) {
                                handleBulkExport(selected);
                            } else {
                                alert('Please select at least one data type');
                            }
                        }}
                        disabled={exporting !== null}
                        className={styles.exportButton}
                    >
                        {exporting === 'bulk' ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <FileSpreadsheet className="w-4 h-4" />
                        )}
                        Export Selected Data
                    </button>
                </div>

                {/* Report Templates */}
                <div className={styles.section}>
                    <h4 className={styles.sectionTitle}>Report Templates</h4>
                    <div className={styles.templateGrid}>
                        {[
                            {
                                id: 'financial_summary',
                                label: 'Financial Summary',
                                description: 'Revenue, payments, and refunds',
                            },
                            {
                                id: 'patient_activity',
                                label: 'Patient Activity',
                                description: 'New patients, cases, appointments',
                            },
                            {
                                id: 'operational_report',
                                label: 'Operational Report',
                                description: 'Cases, quotes, requests status',
                            },
                            {
                                id: 'performance_metrics',
                                label: 'Performance Metrics',
                                description: 'Conversion rates, satisfaction scores',
                            },
                        ].map((template) => (
                            <button
                                key={template.id}
                                onClick={() => handleTemplateExport(template.id)}
                                disabled={exporting !== null}
                                className={styles.templateButton}
                            >
                                {exporting === `template-${template.id}` ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <FileText className="w-4 h-4" />
                                )}
                                <div>
                                    <div className={styles.templateLabel}>{template.label}</div>
                                    <div className={styles.templateDescription}>
                                        {template.description}
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

