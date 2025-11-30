'use client';

import { useState, useEffect } from 'react';
import { Clock, User, FileText, MessageSquare, CheckCircle, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import styles from './StaffActivityLog.module.css';

interface Activity {
    id: string;
    type: 'case_history' | 'audit';
    action: string;
    description: string;
    staff: {
        id: string;
        name: string;
        email: string;
        image?: string | null;
    };
    case: {
        id: string;
        treatmentType?: string;
        patientName: string;
    } | null;
    timestamp: Date;
}

interface StaffActivityLogProps {
    staffId?: string;
    timeRange?: string;
    limit?: number;
}

export default function StaffActivityLog({ staffId, timeRange = '7d', limit = 50 }: StaffActivityLogProps) {
    const router = useRouter();
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'case_history' | 'audit'>('all');

    useEffect(() => {
        fetchActivities();
    }, [staffId, timeRange, limit]);

    const fetchActivities = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (staffId) params.append('staffId', staffId);
            params.append('range', timeRange);
            params.append('limit', String(limit));

            const res = await fetch(`/api/admin/staff/activity?${params.toString()}`);
            if (res.ok) {
                const json = await res.json();
                const formatted = json.activities.map((a: any) => ({
                    ...a,
                    timestamp: new Date(a.timestamp),
                }));
                setActivities(formatted);
            }
        } catch (error) {
            console.error('Error fetching staff activity:', error);
        } finally {
            setLoading(false);
        }
    };

    const getActivityIcon = (action: string, type: string) => {
        if (type === 'audit') {
            return <CheckCircle className="w-4 h-4" />;
        }
        if (action.includes('STATUS')) {
            return <CheckCircle className="w-4 h-4" />;
        }
        if (action.includes('NOTE')) {
            return <FileText className="w-4 h-4" />;
        }
        if (action.includes('MESSAGE')) {
            return <MessageSquare className="w-4 h-4" />;
        }
        return <FileText className="w-4 h-4" />;
    };

    const getActivityColor = (action: string, type: string) => {
        if (type === 'audit') {
            return '#3b82f6';
        }
        if (action.includes('STATUS') && action.includes('CLOSED')) {
            return '#10b981';
        }
        if (action.includes('STATUS')) {
            return '#f59e0b';
        }
        return '#6b7280';
    };

    const formatTimeAgo = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (minutes < 60) {
            return `${minutes}m ago`;
        } else if (hours < 24) {
            return `${hours}h ago`;
        } else {
            return `${days}d ago`;
        }
    };

    const filteredActivities = activities.filter((a) => {
        if (filter === 'all') return true;
        return a.type === filter;
    });

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading activity log...</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h3 className={styles.title}>Staff Activity Log</h3>
                    <p className={styles.subtitle}>Recent actions by staff members</p>
                </div>
                <div className={styles.filters}>
                    <button
                        onClick={() => setFilter('all')}
                        className={`${styles.filterButton} ${filter === 'all' ? styles.active : ''}`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => setFilter('case_history')}
                        className={`${styles.filterButton} ${filter === 'case_history' ? styles.active : ''}`}
                    >
                        Case Actions
                    </button>
                    <button
                        onClick={() => setFilter('audit')}
                        className={`${styles.filterButton} ${filter === 'audit' ? styles.active : ''}`}
                    >
                        System
                    </button>
                </div>
            </div>

            <div className={styles.activityList}>
                {filteredActivities.length === 0 ? (
                    <div className={styles.empty}>
                        <Clock className="w-12 h-12 text-gray-400 mb-2" />
                        <p>No activities found</p>
                    </div>
                ) : (
                    filteredActivities.map((activity) => (
                        <div
                            key={activity.id}
                            className={styles.activityItem}
                            onClick={() => {
                                if (activity.case) {
                                    router.push(`/admin/cases/${activity.case.id}`);
                                }
                            }}
                        >
                            <div
                                className={styles.activityIcon}
                                style={{ color: getActivityColor(activity.action, activity.type) }}
                            >
                                {getActivityIcon(activity.action, activity.type)}
                            </div>
                            <div className={styles.activityContent}>
                                <div className={styles.activityHeader}>
                                    <div className={styles.staffInfo}>
                                        {activity.staff.image && (
                                            <img
                                                src={activity.staff.image}
                                                alt={activity.staff.name}
                                                className={styles.avatar}
                                            />
                                        )}
                                        <span className={styles.staffName}>{activity.staff.name}</span>
                                    </div>
                                    <span className={styles.timeAgo}>{formatTimeAgo(activity.timestamp)}</span>
                                </div>
                                <div className={styles.activityDescription}>{activity.description}</div>
                                {activity.case && (
                                    <div className={styles.caseInfo}>
                                        <FileText className="w-3 h-3" />
                                        <span>
                                            Case: {activity.case.patientName}
                                            {activity.case.treatmentType && ` - ${activity.case.treatmentType}`}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

