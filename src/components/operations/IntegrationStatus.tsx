'use client';

import { useState, useEffect } from 'react';
import {
    CheckCircle,
    XCircle,
    AlertTriangle,
    RefreshCw,
    Activity,
    CreditCard,
    Mail,
    MessageSquare,
    Database,
    Calendar,
} from 'lucide-react';
import styles from './IntegrationStatus.module.css';

const STATUS_ICONS = {
    healthy: CheckCircle,
    degraded: AlertTriangle,
    down: XCircle,
};

const STATUS_COLORS = {
    healthy: '#10b981',
    degraded: '#f59e0b',
    down: '#ef4444',
};

const INTEGRATION_ICONS: Record<string, any> = {
    razorpay: CreditCard,
    email: Mail,
    sms: MessageSquare,
    s3: Database,
    aws: Database,
    calendar: Calendar,
};

export default function IntegrationStatus() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

    useEffect(() => {
        fetchStatus();
        // Auto-refresh every 30 seconds
        const interval = setInterval(() => {
            fetchStatus();
        }, 30000);

        return () => clearInterval(interval);
    }, []);

    const fetchStatus = async () => {
        try {
            const res = await fetch('/api/admin/operations/integrations');
            if (res.ok) {
                const json = await res.json();
                setData(json);
                setLastRefresh(new Date());
            }
        } catch (error) {
            console.error('Error fetching integration status:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading integration status...</div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className={styles.container}>
                <div className={styles.error}>Failed to load integration status</div>
            </div>
        );
    }

    const OverallIcon = STATUS_ICONS[data.overallStatus as keyof typeof STATUS_ICONS];
    const overallColor = STATUS_COLORS[data.overallStatus as keyof typeof STATUS_COLORS];

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Integration Status</h2>
                    <p className={styles.subtitle}>System health and integration monitoring</p>
                </div>
                <button onClick={fetchStatus} className={styles.refreshButton} disabled={loading}>
                    <RefreshCw className={`w-4 h-4 ${loading ? styles.spinning : ''}`} />
                    Refresh
                </button>
            </div>

            {/* Overall Status */}
            <div className={styles.overallStatus} style={{ borderColor: overallColor }}>
                <OverallIcon className="w-6 h-6" style={{ color: overallColor }} />
                <div>
                    <div className={styles.overallTitle}>Overall System Status</div>
                    <div className={styles.overallValue} style={{ color: overallColor }}>
                        {data.overallStatus.toUpperCase()}
                    </div>
                </div>
                <div className={styles.summaryStats}>
                    <div className={styles.summaryStat}>
                        <span className={styles.summaryValue}>{data.summary.healthy}</span>
                        <span className={styles.summaryLabel}>Healthy</span>
                    </div>
                    <div className={styles.summaryStat}>
                        <span className={styles.summaryValue}>{data.summary.degraded}</span>
                        <span className={styles.summaryLabel}>Degraded</span>
                    </div>
                    <div className={styles.summaryStat}>
                        <span className={styles.summaryValue}>{data.summary.down}</span>
                        <span className={styles.summaryLabel}>Down</span>
                    </div>
                </div>
            </div>

            {/* Integration Cards */}
            <div className={styles.integrationsGrid}>
                {Object.entries(data.integrations).map(([key, integration]: [string, any]) => {
                    const Icon = INTEGRATION_ICONS[key] || Activity;
                    const StatusIcon = STATUS_ICONS[integration.status as keyof typeof STATUS_ICONS];
                    const statusColor = STATUS_COLORS[integration.status as keyof typeof STATUS_COLORS];

                    return (
                        <div key={key} className={styles.integrationCard}>
                            <div className={styles.integrationHeader}>
                                <Icon className="w-5 h-5" />
                                <div className={styles.integrationName}>{integration.name}</div>
                                <StatusIcon
                                    className="w-5 h-5"
                                    style={{ color: statusColor, marginLeft: 'auto' }}
                                />
                            </div>
                            <div className={styles.integrationStatus} style={{ color: statusColor }}>
                                {integration.status.toUpperCase()}
                            </div>
                            <div className={styles.integrationMessage}>{integration.message}</div>
                        </div>
                    );
                })}
            </div>

            {/* Recent Errors */}
            {data.recentErrors.length > 0 && (
                <div className={styles.errorsSection}>
                    <h3 className={styles.sectionTitle}>Recent Errors & Warnings</h3>
                    <div className={styles.errorsList}>
                        {data.recentErrors.map((error: any) => (
                            <div key={error.id} className={styles.errorItem}>
                                <div className={styles.errorHeader}>
                                    <span className={styles.errorAction}>{error.action}</span>
                                    <span className={styles.errorDate}>
                                        {new Date(error.createdAt).toLocaleString()}
                                    </span>
                                </div>
                                <div className={styles.errorDetails}>{error.details || 'No details available'}</div>
                                {error.userName && (
                                    <div className={styles.errorUser}>User: {error.userName}</div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className={styles.footer}>
                Last checked: {lastRefresh.toLocaleTimeString()}
            </div>
        </div>
    );
}

