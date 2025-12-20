'use client';

import { useEffect, useState } from 'react';
import { Clock, MapPin } from 'lucide-react';
import styles from './ActivityFeed.module.css';

interface Activity {
    id: string;
    eventType: string;
    displayName: string;
    userCountry?: string;
    description: string;
    createdAt: string | Date;
    resourceName?: string;
}

interface ActivityFeedProps {
    resourceType?: string;
    resourceId?: string;
    limit?: number;
    className?: string;
}

export default function ActivityFeed({
    resourceType,
    resourceId,
    limit = 5,
    className = ''
}: ActivityFeedProps) {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                const params = new URLSearchParams();
                params.append('limit', limit.toString());
                if (resourceType) params.append('resourceType', resourceType);
                if (resourceId) params.append('resourceId', resourceId);

                const response = await fetch(`/api/social-proof/activity-feed?${params}`);
                if (response.ok) {
                    const data = await response.json();
                    setActivities(data);
                }
            } catch (error) {
                console.error('Error fetching activity feed:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchActivities();
        // Refresh every 60 seconds
        const interval = setInterval(fetchActivities, 60000);

        return () => clearInterval(interval);
    }, [resourceType, resourceId, limit]);

    const formatTimeAgo = (date: string | Date) => {
        const now = new Date();
        const then = new Date(date);
        const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);

        if (seconds < 60) return 'just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)} hour${Math.floor(seconds / 3600) > 1 ? 's' : ''} ago`;
        return `${Math.floor(seconds / 86400)} day${Math.floor(seconds / 86400) > 1 ? 's' : ''} ago`;
    };

    if (loading) {
        return (
            <div className={`${styles.feed} ${className}`}>
                <div className={styles.header}>
                    <Clock className={styles.headerIcon} />
                    <h3 className={styles.title}>Recent Activity</h3>
                </div>
                <div className={styles.loading}>Loading recent activity...</div>
            </div>
        );
    }

    if (activities.length === 0) return null;

    return (
        <div className={`${styles.feed} ${className}`}>
            <div className={styles.header}>
                <Clock className={styles.headerIcon} />
                <h3 className={styles.title}>Recent Activity</h3>
                <span className={styles.liveBadge}>
                    <span className={styles.liveDot}></span>
                    LIVE
                </span>
            </div>
            <div className={styles.activities}>
                {activities.map((activity, index) => (
                    <div 
                        key={activity.id} 
                        className={styles.activity}
                        style={{ animationDelay: `${index * 0.1}s` }}
                    >
                        <div className={styles.activityAvatar}>
                            {activity.displayName.charAt(0).toUpperCase()}
                        </div>
                        <div className={styles.activityContent}>
                            <div className={styles.activityText}>
                                <strong>{activity.displayName}</strong> {activity.description}
                            </div>
                            <div className={styles.activityMeta}>
                                {activity.userCountry && (
                                    <span className={styles.location}>
                                        <MapPin className={styles.metaIcon} />
                                        {activity.userCountry}
                                    </span>
                                )}
                                <span className={styles.time}>
                                    {formatTimeAgo(activity.createdAt)}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}












