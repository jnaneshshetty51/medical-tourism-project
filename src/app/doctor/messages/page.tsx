'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { MessageSquare, Bell, Search } from 'lucide-react';
import { DashboardLayout, NavItem } from '@/components/layouts';
import styles from '../cases/page.module.css';

const doctorNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/doctor', icon: <MessageSquare size={18} /> },
    { id: 'cases', label: 'My Cases', href: '/doctor/cases', icon: <MessageSquare size={18} /> },
    { id: 'messages', label: 'Messages', href: '/doctor/messages', icon: <MessageSquare size={18} /> },
];

interface Notification {
    id: string;
    type: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
    link: string | null;
}

export default function DoctorMessagesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [filter, setFilter] = useState<string>('all');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    useEffect(() => {
        if (status === 'authenticated' && session?.user?.role === 'DOCTOR') {
            fetchNotifications();
        }
    }, [status, session, filter]);

    const fetchNotifications = async () => {
        try {
            const params = new URLSearchParams();
            if (filter === 'unread') {
                params.append('read', 'false');
            } else if (filter === 'read') {
                params.append('read', 'true');
            }
            const res = await fetch(`/api/doctor/notifications?${params.toString()}`, {
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                setNotifications(data.notifications || []);
            } else {
                const errorData = await res.json();
                setError(errorData.error || 'Failed to load notifications');
            }
        } catch (err) {
            console.error('Error fetching notifications:', err);
            setError('An error occurred while loading notifications');
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id: string) => {
        try {
            const res = await fetch(`/api/doctor/notifications/${id}/read`, {
                method: 'PATCH',
                credentials: 'include',
            });
            if (res.ok) {
                fetchNotifications();
            }
        } catch (err) {
            console.error('Error marking notification as read:', err);
        }
    };

    if (status === 'loading' || loading) {
        return (
            <DashboardLayout role="doctor" navItems={doctorNavItems} title="Messages & Notifications">
                <div className={styles.loading}>Loading messages...</div>
            </DashboardLayout>
        );
    }

    if (error) {
        return (
            <DashboardLayout role="doctor" navItems={doctorNavItems} title="Messages & Notifications">
                <div className={styles.error}>
                    <p>{error}</p>
                    <button onClick={fetchNotifications}>Retry</button>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout role="doctor" navItems={doctorNavItems} title="Messages & Notifications">
            <div className={styles.container}>
                <div className={styles.header}>
                    <div>
                        <h1>Messages & Notifications</h1>
                        <p>View your notifications and messages</p>
                    </div>
                </div>

                <div className={styles.filters}>
                    {['all', 'unread', 'read'].map((status) => (
                        <button
                            key={status}
                            className={`${styles.filterButton} ${filter === status ? styles.filterButtonActive : ''}`}
                            onClick={() => setFilter(status)}
                        >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                    ))}
                </div>

                {notifications.length === 0 ? (
                    <div className={styles.empty}>
                        <Bell size={48} />
                        <p>No notifications found</p>
                    </div>
                ) : (
                    <div className={styles.list}>
                        {notifications.map((notification) => (
                            <div
                                key={notification.id}
                                className={`${styles.card} ${!notification.read ? styles.unread : ''}`}
                                onClick={() => {
                                    if (!notification.read) {
                                        markAsRead(notification.id);
                                    }
                                    if (notification.link) {
                                        router.push(notification.link);
                                    }
                                }}
                            >
                                <div className={styles.cardHeader}>
                                    <div>
                                        <h3>{notification.title}</h3>
                                        <p className={styles.cardSubtext}>
                                            {new Date(notification.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                    {!notification.read && <div className={styles.unreadDot} />}
                                </div>
                                <div className={styles.cardBody}>
                                    <p>{notification.message}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
