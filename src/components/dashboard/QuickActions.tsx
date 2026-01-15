'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Plus,
    UserPlus,
    Calendar,
    MessageSquare,
    FileText,
    Download,
    Loader2,
} from 'lucide-react';
import styles from './QuickActions.module.css';

interface QuickAction {
    id: string;
    label: string;
    icon: React.ReactNode;
    href?: string;
    onClick?: () => void;
    color: string;
}

export default function QuickActions() {
    const router = useRouter();
    const [exporting, setExporting] = useState(false);
    const [generatingReport, setGeneratingReport] = useState(false);

    const handleExportData = async () => {
        setExporting(true);
        try {
            // Export cases data
            const response = await fetch('/api/admin/cases/export');
            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `cases-export-${new Date().toISOString().split('T')[0]}.csv`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                throw new Error('Export failed');
            }
        } catch (error) {
            console.error('Error exporting data:', error);
            alert('Failed to export data. Please try again.');
        } finally {
            setExporting(false);
        }
    };

    const handleGenerateReport = async () => {
        setGeneratingReport(true);
        try {
            // Navigate to analytics page with report generation
            router.push('/admin/analytics?generate=true');
        } catch (error) {
            console.error('Error generating report:', error);
            alert('Failed to generate report. Please try again.');
        } finally {
            setGeneratingReport(false);
        }
    };

    const actions: QuickAction[] = [
        {
            id: 'create-case',
            label: 'Create New Case',
            icon: <Plus className="w-5 h-5" />,
            href: '/admin/cases/new',
            color: 'bg-primary-light hover:bg-primary',
        },
        {
            id: 'add-patient',
            label: 'Add New Patient',
            icon: <UserPlus className="w-5 h-5" />,
            href: '/admin/patients/new',
            color: 'bg-green-500 hover:bg-green-600',
        },
        {
            id: 'create-appointment',
            label: 'Create Appointment',
            icon: <Calendar className="w-5 h-5" />,
            href: '/admin/appointments?action=create',
            color: 'bg-orange-500 hover:bg-orange-600',
        },
        {
            id: 'bulk-message',
            label: 'Send Bulk Message',
            icon: <MessageSquare className="w-5 h-5" />,
            href: '/admin/communication?action=bulk',
            color: 'bg-purple-500 hover:bg-purple-600',
        },
        {
            id: 'generate-report',
            label: 'Generate Report',
            icon: generatingReport ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />,
            onClick: handleGenerateReport,
            color: 'bg-indigo-500 hover:bg-indigo-600',
        },
        {
            id: 'export-data',
            label: 'Export Data',
            icon: exporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />,
            onClick: handleExportData,
            color: 'bg-primary-light hover:bg-primary',
        },
    ];

    const handleAction = (action: QuickAction) => {
        if (action.onClick) {
            action.onClick();
        } else if (action.href) {
            router.push(action.href);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3 className={styles.title}>Quick Actions</h3>
                <p className={styles.subtitle}>Common tasks at your fingertips</p>
            </div>
            <div className={styles.actionsGrid}>
                {actions.map((action) => (
                    <button
                        key={action.id}
                        onClick={() => handleAction(action)}
                        className={`${styles.actionButton} ${action.color}`}
                        disabled={exporting || generatingReport}
                        title={action.label}
                    >
                        <div className={styles.iconWrapper}>{action.icon}</div>
                        <span className={styles.label}>{action.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

