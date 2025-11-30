'use client';

import { useState, useEffect } from 'react';
import { X, Check, Grid3x3 } from 'lucide-react';
import {
    getWidgetPreferences,
    updateWidgetVisibility,
    resetWidgetPreferences,
    WidgetConfig,
} from '@/lib/widget-preferences';
import styles from './WidgetSelector.module.css';

interface WidgetSelectorProps {
    isOpen: boolean;
    onClose: () => void;
    onUpdate: () => void;
}

interface WidgetGroup {
    category: string;
    widgets: { id: string; label: string; description?: string }[];
}

const WIDGET_GROUPS: WidgetGroup[] = [
    {
        category: 'Key Performance Indicators',
        widgets: [
            { id: 'kpi-new-cases', label: 'New Cases' },
            { id: 'kpi-active-cases', label: 'Active Cases' },
            { id: 'kpi-total-patients', label: 'Total Patients' },
            { id: 'kpi-revenue', label: 'Revenue' },
            { id: 'kpi-conversion-rate', label: 'Conversion Rate' },
            { id: 'kpi-avg-case-value', label: 'Average Case Value' },
            { id: 'kpi-pending-payments', label: 'Pending Payments' },
            { id: 'kpi-failed-payments', label: 'Failed Payments' },
            { id: 'kpi-refunds', label: 'Refunds' },
            { id: 'kpi-active-appointments', label: 'Active Appointments' },
            { id: 'kpi-travel-requests', label: 'Travel Requests' },
            { id: 'kpi-document-requests', label: 'Document Requests' },
            { id: 'kpi-hospital-partners', label: 'Hospital Partners' },
            { id: 'kpi-staff-performance', label: 'Staff Performance' },
            { id: 'kpi-response-time', label: 'Response Time' },
            { id: 'kpi-resolution-time', label: 'Resolution Time' },
            { id: 'kpi-cac', label: 'Customer Acquisition Cost' },
            { id: 'kpi-ltv', label: 'Lifetime Value' },
            { id: 'kpi-quote-conversion', label: 'Quote Conversion' },
            { id: 'kpi-satisfaction', label: 'Patient Satisfaction' },
            { id: 'kpi-nps', label: 'Net Promoter Score' },
        ],
    },
    {
        category: 'Charts & Visualizations',
        widgets: [
            { id: 'chart-revenue-trend', label: 'Revenue Trend' },
            { id: 'chart-case-status', label: 'Case Status Funnel' },
            { id: 'chart-treatment-distribution', label: 'Treatment Distribution' },
            { id: 'chart-destination-distribution', label: 'Destination Distribution' },
            { id: 'chart-payment-status', label: 'Payment Status' },
            { id: 'chart-quote-conversion', label: 'Quote Conversion Funnel' },
            { id: 'chart-monthly-comparison', label: 'Monthly Comparison' },
            { id: 'chart-staff-workload', label: 'Staff Workload' },
            { id: 'chart-hospital-performance', label: 'Hospital Performance' },
            { id: 'chart-patient-acquisition', label: 'Patient Acquisition' },
        ],
    },
    {
        category: 'Other Widgets',
        widgets: [
            { id: 'period-comparison', label: 'Period Comparison' },
            { id: 'export-menu', label: 'Export & Reports' },
            { id: 'scheduled-reports', label: 'Scheduled Reports' },
            { id: 'activity-stream', label: 'Activity Stream' },
            { id: 'quick-actions', label: 'Quick Actions' },
            { id: 'alerts-center', label: 'Alerts Center' },
        ],
    },
];

export default function WidgetSelector({ isOpen, onClose, onUpdate }: WidgetSelectorProps) {
    const [widgets, setWidgets] = useState<WidgetConfig[]>([]);

    useEffect(() => {
        if (isOpen) {
            const prefs = getWidgetPreferences();
            setWidgets(prefs.widgets);
        }
    }, [isOpen]);

    const toggleWidget = (widgetId: string) => {
        const widget = widgets.find((w) => w.id === widgetId);
        if (widget) {
            updateWidgetVisibility(widgetId, !widget.visible);
            setWidgets((prev) =>
                prev.map((w) => (w.id === widgetId ? { ...w, visible: !w.visible } : w))
            );
            onUpdate();
        }
    };

    const handleReset = () => {
        if (confirm('Reset all widgets to default configuration?')) {
            resetWidgetPreferences();
            const prefs = getWidgetPreferences();
            setWidgets(prefs.widgets);
            onUpdate();
        }
    };

    if (!isOpen) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <div className={styles.headerLeft}>
                        <Grid3x3 className="w-5 h-5" />
                        <h2>Widget Selection</h2>
                    </div>
                    <div className={styles.headerRight}>
                        <button onClick={handleReset} className={styles.resetButton}>
                            Reset to Default
                        </button>
                        <button onClick={onClose} className={styles.closeButton}>
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className={styles.content}>
                    {WIDGET_GROUPS.map((group) => (
                        <div key={group.category} className={styles.group}>
                            <h3 className={styles.groupTitle}>{group.category}</h3>
                            <div className={styles.widgetList}>
                                {group.widgets.map((widget) => {
                                    const config = widgets.find((w) => w.id === widget.id);
                                    const isVisible = config?.visible ?? true;

                                    return (
                                        <label
                                            key={widget.id}
                                            className={`${styles.widgetItem} ${
                                                isVisible ? styles.visible : ''
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={isVisible}
                                                onChange={() => toggleWidget(widget.id)}
                                                className={styles.checkbox}
                                            />
                                            <div className={styles.checkmark}>
                                                {isVisible && <Check className="w-4 h-4" />}
                                            </div>
                                            <div className={styles.widgetInfo}>
                                                <span className={styles.widgetLabel}>
                                                    {widget.label}
                                                </span>
                                                {widget.description && (
                                                    <span className={styles.widgetDescription}>
                                                        {widget.description}
                                                    </span>
                                                )}
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                <div className={styles.footer}>
                    <button onClick={onClose} className={styles.doneButton}>
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}

