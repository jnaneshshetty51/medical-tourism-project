'use client';

import { useState, useEffect } from 'react';
import { Calendar, Mail, Plus, Trash2, Edit2, Clock } from 'lucide-react';
import styles from './ScheduledReports.module.css';

interface ScheduledReport {
    id: string;
    name: string;
    templateType: string;
    frequency: 'daily' | 'weekly' | 'monthly';
    recipients: string[];
    timeRange: string;
    enabled: boolean;
    lastSent?: string;
    nextRun?: string;
}

export default function ScheduledReports() {
    const [reports, setReports] = useState<ScheduledReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        templateType: 'financial_summary',
        frequency: 'weekly' as 'daily' | 'weekly' | 'monthly',
        recipients: '',
        timeRange: '30d',
        enabled: true,
    });

    useEffect(() => {
        fetchScheduledReports();
    }, []);

    const fetchScheduledReports = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/reports/scheduled');
            if (res.ok) {
                const data = await res.json();
                setReports(data.scheduledReports || []);
            }
        } catch (error) {
            console.error('Error fetching scheduled reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/admin/reports/scheduled', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    recipients: formData.recipients.split(',').map((r) => r.trim()),
                }),
            });

            if (res.ok) {
                setShowCreateModal(false);
                setFormData({
                    name: '',
                    templateType: 'financial_summary',
                    frequency: 'weekly',
                    recipients: '',
                    timeRange: '30d',
                    enabled: true,
                });
                fetchScheduledReports();
                alert('Scheduled report created successfully!');
            } else {
                throw new Error('Failed to create scheduled report');
            }
        } catch (error) {
            console.error('Error creating scheduled report:', error);
            alert('Failed to create scheduled report. Please try again.');
        }
    };

    const getFrequencyLabel = (freq: string) => {
        switch (freq) {
            case 'daily':
                return 'Daily';
            case 'weekly':
                return 'Weekly';
            case 'monthly':
                return 'Monthly';
            default:
                return freq;
        }
    };

    const getTemplateLabel = (type: string) => {
        switch (type) {
            case 'financial_summary':
                return 'Financial Summary';
            case 'patient_activity':
                return 'Patient Activity';
            case 'operational_report':
                return 'Operational Report';
            case 'performance_metrics':
                return 'Performance Metrics';
            default:
                return type;
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading scheduled reports...</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h3 className={styles.title}>Scheduled Reports</h3>
                    <p className={styles.subtitle}>
                        Automate report generation and delivery
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className={styles.createButton}
                >
                    <Plus className="w-4 h-4" />
                    Create Scheduled Report
                </button>
            </div>

            {reports.length === 0 ? (
                <div className={styles.empty}>
                    <Calendar className="w-12 h-12 text-gray-400 mb-2" />
                    <p>No scheduled reports</p>
                    <p className={styles.emptySubtext}>
                        Create a scheduled report to automatically generate and email reports
                    </p>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className={styles.createButton}
                    >
                        <Plus className="w-4 h-4" />
                        Create Your First Scheduled Report
                    </button>
                </div>
            ) : (
                <div className={styles.reportsList}>
                    {reports.map((report) => (
                        <div key={report.id} className={styles.reportCard}>
                            <div className={styles.reportHeader}>
                                <div>
                                    <h4 className={styles.reportName}>{report.name}</h4>
                                    <p className={styles.reportType}>
                                        {getTemplateLabel(report.templateType)}
                                    </p>
                                </div>
                                <div className={styles.reportActions}>
                                    <span
                                        className={`${styles.statusBadge} ${
                                            report.enabled ? styles.enabled : styles.disabled
                                        }`}
                                    >
                                        {report.enabled ? 'Active' : 'Disabled'}
                                    </span>
                                </div>
                            </div>
                            <div className={styles.reportDetails}>
                                <div className={styles.detailItem}>
                                    <Clock className="w-4 h-4" />
                                    <span>Frequency: {getFrequencyLabel(report.frequency)}</span>
                                </div>
                                <div className={styles.detailItem}>
                                    <Mail className="w-4 h-4" />
                                    <span>{report.recipients.length} recipient(s)</span>
                                </div>
                                {report.lastSent && (
                                    <div className={styles.detailItem}>
                                        <span>Last sent: {new Date(report.lastSent).toLocaleDateString()}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {showCreateModal && (
                <div className={styles.modalOverlay} onClick={() => setShowCreateModal(false)}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h3>Create Scheduled Report</h3>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className={styles.closeButton}
                            >
                                ×
                            </button>
                        </div>
                        <form onSubmit={handleCreate} className={styles.modalForm}>
                            <div className={styles.formGroup}>
                                <label>Report Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({ ...formData, name: e.target.value })
                                    }
                                    required
                                    placeholder="e.g., Weekly Financial Summary"
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Template Type</label>
                                <select
                                    value={formData.templateType}
                                    onChange={(e) =>
                                        setFormData({ ...formData, templateType: e.target.value })
                                    }
                                    required
                                >
                                    <option value="financial_summary">Financial Summary</option>
                                    <option value="patient_activity">Patient Activity</option>
                                    <option value="operational_report">Operational Report</option>
                                    <option value="performance_metrics">Performance Metrics</option>
                                </select>
                            </div>
                            <div className={styles.formGroup}>
                                <label>Frequency</label>
                                <select
                                    value={formData.frequency}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            frequency: e.target.value as 'daily' | 'weekly' | 'monthly',
                                        })
                                    }
                                    required
                                >
                                    <option value="daily">Daily</option>
                                    <option value="weekly">Weekly</option>
                                    <option value="monthly">Monthly</option>
                                </select>
                            </div>
                            <div className={styles.formGroup}>
                                <label>Recipients (comma-separated emails)</label>
                                <input
                                    type="text"
                                    value={formData.recipients}
                                    onChange={(e) =>
                                        setFormData({ ...formData, recipients: e.target.value })
                                    }
                                    required
                                    placeholder="admin@example.com, manager@example.com"
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Time Range</label>
                                <select
                                    value={formData.timeRange}
                                    onChange={(e) =>
                                        setFormData({ ...formData, timeRange: e.target.value })
                                    }
                                    required
                                >
                                    <option value="7d">Last 7 days</option>
                                    <option value="30d">Last 30 days</option>
                                    <option value="90d">Last 90 days</option>
                                    <option value="mtd">Month to date</option>
                                    <option value="ytd">Year to date</option>
                                </select>
                            </div>
                            <div className={styles.modalActions}>
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className={styles.cancelButton}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className={styles.submitButton}>
                                    Create Scheduled Report
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

