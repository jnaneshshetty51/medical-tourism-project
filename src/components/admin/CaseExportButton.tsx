'use client';

import { useState } from 'react';
import { Download, FileText, FileSpreadsheet, FileJson } from 'lucide-react';
import styles from './CaseExportButton.module.css';

interface CaseExportButtonProps {
    caseId: string;
}

export default function CaseExportButton({ caseId }: CaseExportButtonProps) {
    const [exporting, setExporting] = useState(false);
    const [showMenu, setShowMenu] = useState(false);

    const handleExport = async (format: 'json' | 'csv' | 'pdf', purpose: 'general' | 'legal' | 'audit' | 'insurance' = 'general') => {
        setExporting(true);
        setShowMenu(false);

        try {
            const url = `/api/admin/cases/${caseId}/export?format=${format}&purpose=${purpose}&includeSensitive=true`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error('Export failed');
            }

            // Handle different formats
            if (format === 'json') {
                const data = await response.json();
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `case-${caseId}-export-${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            } else if (format === 'csv') {
                const text = await response.text();
                const blob = new Blob([text], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `case-${caseId}-export-${new Date().toISOString().split('T')[0]}.csv`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            } else if (format === 'pdf') {
                // For PDF, we'll open in new window or download HTML
                const html = await response.text();
                const blob = new Blob([html], { type: 'text/html' });
                const url = window.URL.createObjectURL(blob);
                window.open(url, '_blank');
                // Note: In production, you'd want to convert HTML to PDF server-side
            }

            alert(`Case exported successfully as ${format.toUpperCase()}`);
        } catch (error) {
            console.error('Error exporting case:', error);
            alert('Failed to export case. Please try again.');
        } finally {
            setExporting(false);
        }
    };

    return (
        <div className={styles.container}>
            <button
                onClick={() => setShowMenu(!showMenu)}
                disabled={exporting}
                className={styles.exportButton}
            >
                <Download size={16} />
                {exporting ? 'Exporting...' : 'Export Case'}
            </button>

            {showMenu && (
                <>
                    <div className={styles.overlay} onClick={() => setShowMenu(false)} />
                    <div className={styles.menu}>
                        <div className={styles.menuHeader}>
                            <h4>Export Case Data</h4>
                            <p>Choose format and purpose</p>
                        </div>

                        <div className={styles.formatSection}>
                            <h5>Format</h5>
                            <div className={styles.formatOptions}>
                                <button
                                    onClick={() => handleExport('json', 'general')}
                                    className={styles.formatButton}
                                >
                                    <FileJson size={20} />
                                    <span>JSON</span>
                                    <small>Structured data</small>
                                </button>
                                <button
                                    onClick={() => handleExport('csv', 'general')}
                                    className={styles.formatButton}
                                >
                                    <FileSpreadsheet size={20} />
                                    <span>CSV</span>
                                    <small>Spreadsheet</small>
                                </button>
                                <button
                                    onClick={() => handleExport('pdf', 'general')}
                                    className={styles.formatButton}
                                >
                                    <FileText size={20} />
                                    <span>PDF</span>
                                    <small>Document</small>
                                </button>
                            </div>
                        </div>

                        <div className={styles.purposeSection}>
                            <h5>Purpose</h5>
                            <div className={styles.purposeOptions}>
                                <button
                                    onClick={() => handleExport('json', 'legal')}
                                    className={styles.purposeButton}
                                >
                                    Legal
                                </button>
                                <button
                                    onClick={() => handleExport('json', 'audit')}
                                    className={styles.purposeButton}
                                >
                                    Audit
                                </button>
                                <button
                                    onClick={() => handleExport('json', 'insurance')}
                                    className={styles.purposeButton}
                                >
                                    Insurance
                                </button>
                                <button
                                    onClick={() => handleExport('json', 'general')}
                                    className={styles.purposeButton}
                                >
                                    General
                                </button>
                            </div>
                        </div>

                        <div className={styles.info}>
                            <p>✓ Includes: Medical data, communication, payments, documents</p>
                            <p>✓ All exports are logged for audit purposes</p>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

