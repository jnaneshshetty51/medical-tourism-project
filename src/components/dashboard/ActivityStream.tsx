'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import {
    Briefcase,
    DollarSign,
    FileText,
    Calendar,
    Plane,
    Activity,
    ArrowRight,
    Clock,
    User,
} from 'lucide-react';
import EmptyState from './EmptyState';
import styles from './ActivityStream.module.css';

interface Activity {
    id: string;
    type: string;
    title: string;
    description: string;
    timestamp: string;
    caseId?: string;
    caseTitle?: string;
    patientName?: string;
    metadata?: Record<string, any>;
}

interface ActivityStreamProps {
    limit?: number;
    autoRefresh?: boolean;
}

export default function ActivityStream({ limit = 50, autoRefresh = true }: ActivityStreamProps) {
    const { data: session } = useSession();
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const eventSourceRef = useRef<EventSource | null>(null);
    const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

    const getActivityIcon = (type: string) => {
        switch (type) {
            case 'CASE_CREATED':
                return <Briefcase className="w-4 h-4" />;
            case 'PAYMENT_RECEIVED':
                return <DollarSign className="w-4 h-4" />;
            case 'QUOTE_SHARED':
            case 'QUOTE_ACCEPTED':
                return <FileText className="w-4 h-4" />;
            case 'APPOINTMENT_SCHEDULED':
                return <Calendar className="w-4 h-4" />;
            case 'DOCUMENT_UPLOADED':
                return <FileText className="w-4 h-4" />;
            case 'TRAVEL_REQUEST_CREATED':
                return <Plane className="w-4 h-4" />;
            case 'STATUS_CHANGED':
            case 'CASE_ACTIVITY':
                return <Activity className="w-4 h-4" />;
            default:
                return <Activity className="w-4 h-4" />;
        }
    };

    const getActivityColor = (type: string) => {
        switch (type) {
            case 'CASE_CREATED':
                return 'bg-primary/20 text-primary-dark';
            case 'PAYMENT_RECEIVED':
                return 'bg-green-100 text-green-700';
            case 'QUOTE_SHARED':
                return 'bg-purple-100 text-purple-700';
            case 'QUOTE_ACCEPTED':
                return 'bg-emerald-100 text-emerald-700';
            case 'APPOINTMENT_SCHEDULED':
                return 'bg-orange-100 text-orange-700';
            case 'DOCUMENT_UPLOADED':
                return 'bg-indigo-100 text-indigo-700';
            case 'TRAVEL_REQUEST_CREATED':
                return 'bg-cyan-100 text-cyan-700';
            case 'STATUS_CHANGED':
                return 'bg-yellow-100 text-yellow-700';
            default:
                return 'bg-gray-100 text-gray-700';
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

    const fetchActivities = async () => {
        try {
            const res = await fetch(`/api/admin/dashboard/activity?limit=${limit}`);
            if (!res.ok) {
                throw new Error('Failed to fetch activities');
            }
            const data = await res.json();
            setActivities(data.activities || []);
            setError(null);
        } catch (err) {
            console.error('Error fetching activities:', err);
            setError('Failed to load activities');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!session) return;

        // Initial fetch
        fetchActivities();

        if (autoRefresh) {
            // Set up polling as fallback (every 10 seconds)
            pollIntervalRef.current = setInterval(fetchActivities, 10000);

            // Try to set up SSE connection
            try {
                const eventSource = new EventSource('/api/admin/dashboard/activity/stream');
                eventSourceRef.current = eventSource;

                eventSource.onmessage = (event) => {
                    try {
                        const activity: Activity = JSON.parse(event.data);
                        setActivities((prev) => {
                            // Avoid duplicates
                            if (prev.some((a) => a.id === activity.id)) {
                                return prev;
                            }
                            // Add new activity at the beginning
                            return [activity, ...prev].slice(0, limit);
                        });
                    } catch (error) {
                        console.error('Error parsing SSE activity:', error);
                    }
                };

                eventSource.onerror = () => {
                    // SSE failed, rely on polling
                    if (eventSource.readyState === EventSource.CLOSED) {
                        eventSource.close();
                    }
                };
            } catch (error) {
                console.error('Error setting up SSE:', error);
                // Fall back to polling only
            }
        }

        return () => {
            if (eventSourceRef.current) {
                eventSourceRef.current.close();
            }
            if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current);
            }
        };
    }, [session, limit, autoRefresh]);

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <h3 className={styles.title}>Live Activity Stream</h3>
                </div>
                <div className={styles.loading}>Loading activities...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <h3 className={styles.title}>Live Activity Stream</h3>
                </div>
                <div className={styles.error}>{error}</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3 className={styles.title}>Live Activity Stream</h3>
                {autoRefresh && (
                    <span className={styles.liveIndicator}>
                        <span className={styles.liveDot}></span>
                        Live
                    </span>
                )}
            </div>

            <div className={styles.activities}>
                {activities.length === 0 ? (
                    <div className={styles.emptyStateWrapper}>
                        <EmptyState
                            icon={<Activity size={32} className="text-gray-400" />}
                            title="No Recent Activities"
                            description="System activities and case updates will appear here in real-time. Activities include case creation, payments, quotes, appointments, and status changes."
                            variant="info"
                        />
                    </div>
                ) : (
                    activities.map((activity) => (
                        <div key={activity.id} className={styles.activityItem}>
                            <div className={`${styles.iconContainer} ${getActivityColor(activity.type)}`}>
                                {getActivityIcon(activity.type)}
                            </div>
                            <div className={styles.content}>
                                <div className={styles.activityHeader}>
                                    <h4 className={styles.activityTitle}>{activity.title}</h4>
                                    <span className={styles.timestamp}>
                                        <Clock className="w-3 h-3" />
                                        {formatTimestamp(activity.timestamp)}
                                    </span>
                                </div>
                                <p className={styles.description}>{activity.description}</p>
                                {activity.caseId && (
                                    <div className={styles.metadata}>
                                        {activity.patientName && (
                                            <span className={styles.metaItem}>
                                                <User className="w-3 h-3" />
                                                {activity.patientName}
                                            </span>
                                        )}
                                        {activity.caseTitle && (
                                            <span className={styles.metaItem}>
                                                <Briefcase className="w-3 h-3" />
                                                {activity.caseTitle}
                                            </span>
                                        )}
                                        {activity.metadata?.amount && (
                                            <span className={styles.metaItem}>
                                                <DollarSign className="w-3 h-3" />
                                                ${activity.metadata.amount.toLocaleString()}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                            {activity.caseId && (
                                <a
                                    href={`/admin/cases/${activity.caseId}`}
                                    className={styles.viewLink}
                                    title="View case"
                                >
                                    <ArrowRight className="w-4 h-4" />
                                </a>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

