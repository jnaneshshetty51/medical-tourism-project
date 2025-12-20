'use client';

import { useState, useEffect } from 'react';
import {
    AlertTriangle,
    DollarSign,
    Plane,
    UserX,
    Calendar,
    FileText,
    XCircle,
    Clock,
    CheckCircle2,
    ExternalLink,
    RefreshCw,
} from 'lucide-react';
import EmptyState from './EmptyState';
import styles from './AlertsCenter.module.css';

interface Alert {
    id: string;
    type: string;
    severity: 'high' | 'medium' | 'info';
    title: string;
    message: string;
    timestamp: string;
    metadata?: Record<string, any>;
    actionUrl?: string;
}

interface AlertsCenterProps {
    autoRefresh?: boolean;
    refreshInterval?: number;
}

export default function AlertsCenter({
    autoRefresh = true,
    refreshInterval = 30000, // 30 seconds
}: AlertsCenterProps) {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [counts, setCounts] = useState({ total: 0, high: 0, medium: 0, info: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'info'>('all');
    const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());

    const fetchAlerts = async () => {
        try {
            const res = await fetch('/api/admin/dashboard/alerts');
            if (!res.ok) {
                throw new Error('Failed to fetch alerts');
            }
            const data = await res.json();
            setAlerts(data.alerts || []);
            setCounts(data.counts || { total: 0, high: 0, medium: 0, info: 0 });
            setError(null);
        } catch (err) {
            console.error('Error fetching alerts:', err);
            setError('Failed to load alerts');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();

        if (autoRefresh) {
            const interval = setInterval(fetchAlerts, refreshInterval);
            return () => clearInterval(interval);
        }
    }, [autoRefresh, refreshInterval]);

    const getAlertIcon = (type: string) => {
        switch (type) {
            case 'OVERDUE_PAYMENT':
                return <DollarSign className="w-5 h-5" />;
            case 'PENDING_TRAVEL_REQUEST':
                return <Plane className="w-5 h-5" />;
            case 'UNASSIGNED_CASE':
                return <UserX className="w-5 h-5" />;
            case 'UPCOMING_APPOINTMENT':
                return <Calendar className="w-5 h-5" />;
            case 'EXPIRING_DOCUMENT':
                return <FileText className="w-5 h-5" />;
            case 'FAILED_PAYMENT':
                return <XCircle className="w-5 h-5" />;
            case 'SLA_VIOLATION':
                return <Clock className="w-5 h-5" />;
            default:
                return <AlertTriangle className="w-5 h-5" />;
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'high':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'medium':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'info':
                return 'bg-primary/20 text-blue-800 border-blue-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const formatTimestamp = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) {
            return 'Just now';
        } else if (diffMins < 60) {
            return `${diffMins}m ago`;
        } else if (diffHours < 24) {
            return `${diffHours}h ago`;
        } else if (diffDays < 7) {
            return `${diffDays}d ago`;
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    };

    const handleDismiss = (alertId: string) => {
        setDismissedAlerts((prev) => new Set(prev).add(alertId));
    };

    const filteredAlerts = alerts.filter((alert) => {
        if (dismissedAlerts.has(alert.id)) return false;
        if (filter === 'all') return true;
        return alert.severity === filter;
    });

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <h3 className={styles.title}>Alerts & Notifications</h3>
                </div>
                <div className={styles.loading}>Loading alerts...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <h3 className={styles.title}>Alerts & Notifications</h3>
                </div>
                <div className={styles.error}>{error}</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h3 className={styles.title}>Alerts & Notifications</h3>
                    <p className={styles.subtitle}>
                        {counts.total} alert{counts.total !== 1 ? 's' : ''} requiring attention
                    </p>
                </div>
                <button
                    onClick={fetchAlerts}
                    className={styles.refreshButton}
                    title="Refresh alerts"
                >
                    <RefreshCw className="w-4 h-4" />
                </button>
            </div>

            {/* Filter Tabs */}
            <div className={styles.filters}>
                <button
                    onClick={() => setFilter('all')}
                    className={`${styles.filterButton} ${filter === 'all' ? styles.active : ''}`}
                >
                    All ({counts.total})
                </button>
                <button
                    onClick={() => setFilter('high')}
                    className={`${styles.filterButton} ${filter === 'high' ? styles.active : ''}`}
                >
                    High ({counts.high})
                </button>
                <button
                    onClick={() => setFilter('medium')}
                    className={`${styles.filterButton} ${filter === 'medium' ? styles.active : ''}`}
                >
                    Medium ({counts.medium})
                </button>
                <button
                    onClick={() => setFilter('info')}
                    className={`${styles.filterButton} ${filter === 'info' ? styles.active : ''}`}
                >
                    Info ({counts.info})
                </button>
            </div>

            {/* Alerts List */}
            <div className={styles.alertsList}>
                {filteredAlerts.length === 0 ? (
                    <div className={styles.emptyStateWrapper}>
                        <EmptyState
                            icon={<CheckCircle2 size={32} className="text-green-500" />}
                            title={filter !== 'all' ? `No ${filter} Severity Alerts` : 'All Clear!'}
                            description={
                                filter !== 'all'
                                    ? `You have no ${filter} severity alerts at this time. Alerts will appear here when issues require your attention.`
                                    : 'No alerts requiring attention at this time. The system will notify you when there are overdue payments, pending travel requests, unassigned cases, or other items that need action.'
                            }
                            variant="success"
                        />
                    </div>
                ) : (
                    filteredAlerts.map((alert) => (
                        <div
                            key={alert.id}
                            className={`${styles.alertItem} ${getSeverityColor(alert.severity)}`}
                        >
                            <div className={styles.alertIcon}>{getAlertIcon(alert.type)}</div>
                            <div className={styles.alertContent}>
                                <div className={styles.alertHeader}>
                                    <h4 className={styles.alertTitle}>{alert.title}</h4>
                                    <span className={styles.alertTime}>
                                        {formatTimestamp(alert.timestamp)}
                                    </span>
                                </div>
                                <p className={styles.alertMessage}>{alert.message}</p>
                                {alert.metadata?.patientName && (
                                    <div className={styles.alertMetadata}>
                                        Patient: {alert.metadata.patientName}
                                    </div>
                                )}
                            </div>
                            <div className={styles.alertActions}>
                                {alert.actionUrl && (
                                    <a
                                        href={alert.actionUrl}
                                        className={styles.actionLink}
                                        title="View details"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                    </a>
                                )}
                                <button
                                    onClick={() => handleDismiss(alert.id)}
                                    className={styles.dismissButton}
                                    title="Dismiss alert"
                                >
                                    <XCircle className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

