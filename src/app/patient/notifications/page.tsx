'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { patientNavLinks } from '@/lib/patientNav';
import styles from './notifications.module.css';

interface Notification {
    id: string;
    type: string;
    title: string;
    message: string;
    link: string | null;
    read: boolean;
    priority: string;
    category: string | null;
    createdAt: string;
}

export default function PatientNotificationsPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
    const [typeFilter, setTypeFilter] = useState<string>('all');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated') {
            fetchNotifications();
        }
    }, [status, router, filter, typeFilter]);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (filter === 'unread') params.append('read', 'false');
            if (filter === 'read') params.append('read', 'true');
            if (typeFilter !== 'all') params.append('type', typeFilter);

            const res = await fetch(`/api/patient/notifications?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                setNotifications(data.notifications || []);
                setUnreadCount(data.unreadCount || 0);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (notificationIds: string[], read: boolean) => {
        try {
            const res = await fetch('/api/patient/notifications', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ notificationIds, read }),
            });

            if (res.ok) {
                fetchNotifications();
            }
        } catch (error) {
            console.error('Error updating notifications:', error);
        }
    };

    const deleteNotifications = async (ids: string[]) => {
        if (!confirm('Are you sure you want to delete these notifications?')) {
            return;
        }

        try {
            const res = await fetch(`/api/patient/notifications?ids=${ids.join(',')}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                fetchNotifications();
            }
        } catch (error) {
            console.error('Error deleting notifications:', error);
        }
    };

    const markAllAsRead = () => {
        const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
        if (unreadIds.length > 0) {
            markAsRead(unreadIds, true);
        }
    };

    const deleteAllRead = async () => {
        if (!confirm('Delete all read notifications?')) {
            return;
        }

        try {
            const res = await fetch('/api/patient/notifications', {
                method: 'DELETE',
            });

            if (res.ok) {
                fetchNotifications();
            }
        } catch (error) {
            console.error('Error deleting notifications:', error);
        }
    };

    const getNotificationIcon = (type: string) => {
        const icons: Record<string, string> = {
            MESSAGE: '💬',
            APPOINTMENT: '📅',
            QUOTE: '💰',
            PAYMENT: '💳',
            DOCUMENT: '📄',
            CASE: '📋',
            SYSTEM: '🔔',
            ALERT: '⚠️',
            REMINDER: '⏰',
        };
        return icons[type] || '🔔';
    };

    const getPriorityColor = (priority: string) => {
        const colors: Record<string, string> = {
            LOW: 'text-gray-500',
            NORMAL: 'text-blue-600',
            HIGH: 'text-orange-600',
            URGENT: 'text-red-600',
        };
        return colors[priority] || 'text-gray-600';
    };

    if (status === 'loading' || loading) {
        return (
            <DashboardLayout navLinks={patientNavLinks} title="Patient Portal">
                <div>Loading notifications...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout navLinks={patientNavLinks} title="Patient Portal">
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Notifications</h1>
                    <p className={styles.pageDescription}>
                        Stay updated with all your case updates and important information.
                    </p>
                </div>
                <div className={styles.headerActions}>
                    {unreadCount > 0 && (
                        <button
                            onClick={markAllAsRead}
                            className={styles.actionButton}
                        >
                            Mark All as Read
                        </button>
                    )}
                    <button
                        onClick={deleteAllRead}
                        className={styles.actionButtonSecondary}
                    >
                        Clear Read
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className={styles.filters}>
                <div className={styles.filterGroup}>
                    <button
                        className={`${styles.filterButton} ${filter === 'all' ? styles.active : ''}`}
                        onClick={() => setFilter('all')}
                    >
                        All ({notifications.length})
                    </button>
                    <button
                        className={`${styles.filterButton} ${filter === 'unread' ? styles.active : ''}`}
                        onClick={() => setFilter('unread')}
                    >
                        Unread ({unreadCount})
                    </button>
                    <button
                        className={`${styles.filterButton} ${filter === 'read' ? styles.active : ''}`}
                        onClick={() => setFilter('read')}
                    >
                        Read
                    </button>
                </div>
                <div className={styles.filterGroup}>
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className={styles.typeFilter}
                    >
                        <option value="all">All Types</option>
                        <option value="MESSAGE">Messages</option>
                        <option value="APPOINTMENT">Appointments</option>
                        <option value="QUOTE">Quotes</option>
                        <option value="PAYMENT">Payments</option>
                        <option value="DOCUMENT">Documents</option>
                        <option value="CASE">Cases</option>
                        <option value="REMINDER">Reminders</option>
                    </select>
                </div>
            </div>

            {/* Notifications List */}
            {notifications.length === 0 ? (
                <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>🔔</div>
                    <h3>No notifications</h3>
                    <p>You're all caught up! Check back later for updates.</p>
                </div>
            ) : (
                <div className={styles.notificationsList}>
                    {notifications.map((notification) => (
                        <div
                            key={notification.id}
                            className={`${styles.notificationCard} ${!notification.read ? styles.unread : ''}`}
                        >
                            <div className={styles.notificationIcon}>
                                {getNotificationIcon(notification.type)}
                            </div>
                            <div className={styles.notificationContent}>
                                <div className={styles.notificationHeader}>
                                    <h3 className={styles.notificationTitle}>
                                        {notification.title}
                                    </h3>
                                    <span className={`${styles.priority} ${getPriorityColor(notification.priority)}`}>
                                        {notification.priority}
                                    </span>
                                </div>
                                <p className={styles.notificationMessage}>
                                    {notification.message}
                                </p>
                                <div className={styles.notificationFooter}>
                                    <span className={styles.notificationTime}>
                                        {new Date(notification.createdAt).toLocaleString()}
                                    </span>
                                    {notification.category && (
                                        <span className={styles.category}>
                                            {notification.category}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className={styles.notificationActions}>
                                {notification.link && (
                                    <button
                                        onClick={() => router.push(notification.link!)}
                                        className={styles.viewButton}
                                    >
                                        View
                                    </button>
                                )}
                                {!notification.read ? (
                                    <button
                                        onClick={() => markAsRead([notification.id], true)}
                                        className={styles.markReadButton}
                                    >
                                        Mark Read
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => markAsRead([notification.id], false)}
                                        className={styles.markUnreadButton}
                                    >
                                        Mark Unread
                                    </button>
                                )}
                                <button
                                    onClick={() => deleteNotifications([notification.id])}
                                    className={styles.deleteButton}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </DashboardLayout>
    );
}

