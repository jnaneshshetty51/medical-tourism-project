'use client';

import { useEffect, useState } from 'react';
import { Eye, Calendar, MessageSquare, TrendingUp } from 'lucide-react';
import styles from './SocialProofWidget.module.css';

interface SocialProofMetrics {
    activeViewers: number;
    bookings24h: number;
    quotesLastHour: number;
    successRate: number;
    totalPatients: number;
    lastUpdated: string;
}

interface SocialProofWidgetProps {
    resourceType?: string;
    resourceId?: string;
    className?: string;
}

export default function SocialProofWidget({ 
    resourceType, 
    resourceId,
    className = '' 
}: SocialProofWidgetProps) {
    const [metrics, setMetrics] = useState<SocialProofMetrics | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                const params = new URLSearchParams();
                if (resourceType) params.append('resourceType', resourceType);
                if (resourceId) params.append('resourceId', resourceId);

                const response = await fetch(`/api/social-proof/metrics?${params}`);
                if (response.ok) {
                    const data = await response.json();
                    setMetrics(data);
                }
            } catch (error) {
                console.error('Error fetching social proof metrics:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMetrics();
        // Refresh metrics every 30 seconds
        const interval = setInterval(fetchMetrics, 30000);

        return () => clearInterval(interval);
    }, [resourceType, resourceId]);

    if (loading) {
        return (
            <div className={`${styles.widget} ${className}`}>
                <div className={styles.loading}>Loading live statistics...</div>
            </div>
        );
    }

    if (!metrics) return null;

    return (
        <div className={`${styles.widget} ${className}`}>
            <div className={styles.metricsGrid}>
                {metrics.activeViewers > 0 && (
                    <div className={styles.metric}>
                        <div className={styles.metricIcon}>
                            <Eye className={styles.icon} />
                        </div>
                        <div className={styles.metricContent}>
                            <div className={styles.metricValue}>
                                <span className={styles.pulse}></span>
                                {metrics.activeViewers}
                            </div>
                            <div className={styles.metricLabel}>
                                {metrics.activeViewers === 1 ? 'person viewing now' : 'people viewing now'}
                            </div>
                        </div>
                    </div>
                )}

                {metrics.bookings24h > 0 && (
                    <div className={styles.metric}>
                        <div className={styles.metricIcon}>
                            <Calendar className={styles.icon} />
                        </div>
                        <div className={styles.metricContent}>
                            <div className={styles.metricValue}>{metrics.bookings24h}</div>
                            <div className={styles.metricLabel}>
                                {metrics.bookings24h === 1 ? 'booking' : 'bookings'} in last 24 hours
                            </div>
                        </div>
                    </div>
                )}

                {metrics.quotesLastHour > 0 && (
                    <div className={styles.metric}>
                        <div className={styles.metricIcon}>
                            <MessageSquare className={styles.icon} />
                        </div>
                        <div className={styles.metricContent}>
                            <div className={styles.metricValue}>{metrics.quotesLastHour}</div>
                            <div className={styles.metricLabel}>
                                {metrics.quotesLastHour === 1 ? 'quote' : 'quotes'} requested this hour
                            </div>
                        </div>
                    </div>
                )}

                <div className={styles.metric}>
                    <div className={styles.metricIcon}>
                        <TrendingUp className={styles.icon} />
                    </div>
                    <div className={styles.metricContent}>
                        <div className={styles.metricValue}>{metrics.successRate}%</div>
                        <div className={styles.metricLabel}>Success rate</div>
                    </div>
                </div>
            </div>
        </div>
    );
}












