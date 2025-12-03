'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Calendar, DollarSign, FileText, MessageSquare, TrendingUp, Clock, CheckCircle, XCircle, Bell, AlertCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import StatCard from '@/components/dashboard/StatCard';
import styles from './dashboard.module.css';

interface HospitalStats {
    totalCases: number;
    pendingQuotes: number;
    activeCases: number;
    completedCases: number;
    totalRevenue: number;
}

export default function HospitalDashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [stats, setStats] = useState<HospitalStats | null>(null);
    const [recentCases, setRecentCases] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [unreadNotifications, setUnreadNotifications] = useState(0);
    const [recentNotifications, setRecentNotifications] = useState<any[]>([]);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated' && session?.user?.role === 'HOSPITAL') {
            fetchDashboardData();
        } else if (status === 'authenticated') {
            router.push('/');
        }
    }, [status, session, router]);

    const fetchDashboardData = async () => {
        try {
            const [statsRes, casesRes, notificationsRes] = await Promise.all([
                fetch('/api/hospital/stats'),
                fetch('/api/hospital/cases?limit=5'),
                fetch('/api/notifications?limit=5'),
            ]);

            if (statsRes.ok) {
                const statsData = await statsRes.json();
                setStats(statsData);
            }

            if (casesRes.ok) {
                const casesData = await casesRes.json();
                setRecentCases(casesData.cases || []);
            }

            if (notificationsRes.ok) {
                const notificationsData = await notificationsRes.json();
                setUnreadNotifications(notificationsData.unreadCount || 0);
                setRecentNotifications(notificationsData.notifications || []);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const hospitalNavLinks = [
        { href: '/hospital/dashboard', label: 'Dashboard', icon: '📊' },
        { href: '/hospital/cases', label: 'Cases', icon: '📋' },
        { href: '/hospital/quotes', label: 'Quotes', icon: '💰' },
        { href: '/hospital/documents', label: 'Documents', icon: '📁' },
        { href: '/hospital/messages', label: 'Messages', icon: '💬' },
        { href: '/hospital/analytics', label: 'Analytics', icon: '📈' },
    ];

    if (loading || status === 'loading') {
        return (
            <DashboardLayout navLinks={hospitalNavLinks}>
                <div className={styles.loadingState}>
                    <div className={styles.loadingSpinner}></div>
                    <div className={styles.loadingText}>Loading dashboard...</div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout navLinks={hospitalNavLinks}>
            <div className={styles.container}>
                {/* Stats Grid */}
                {stats && (
                    <div className={styles.statsGrid}>
                        <StatCard
                            title="Total Cases"
                            value={stats.totalCases}
                            icon="📋"
                            iconColor="primary"
                        />
                        <StatCard
                            title="Pending Quotes"
                            value={stats.pendingQuotes}
                            icon="⏳"
                            iconColor="warning"
                        />
                        <StatCard
                            title="Active Cases"
                            value={stats.activeCases}
                            icon="🔄"
                            iconColor="success"
                        />
                        <StatCard
                            title="Total Revenue"
                            value={`$${stats.totalRevenue.toLocaleString()}`}
                            icon="💰"
                            iconColor="primary"
                        />
                    </div>
                )}

                {/* Notifications Alert */}
                {unreadNotifications > 0 && (
                    <div className={styles.notificationAlert}>
                        <div className={styles.notificationAlertContent}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div className={styles.notificationIconWrapper}>
                                    <Bell className="w-6 h-6 text-blue-600" />
                                </div>
                                <div className={styles.notificationText}>
                                    <h3 className={styles.notificationTitle}>
                                        {unreadNotifications} New Notification{unreadNotifications !== 1 ? 's' : ''}
                                    </h3>
                                    <p className={styles.notificationDescription}>
                                        You have unread notifications. Check them out to stay updated.
                                    </p>
                                </div>
                            </div>
                            <Link href="/notifications" className={styles.notificationButton}>
                                View Notifications
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                )}

                {/* Recent Notifications */}
                {recentNotifications.length > 0 && (
                    <div className={styles.cardContainer}>
                        <div className={styles.cardHeader}>
                            <h2 className={styles.cardTitle}>Recent Notifications</h2>
                            <Link href="/notifications" className={styles.cardActionLink}>
                                View All
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                        <div>
                            {recentNotifications.slice(0, 5).map((notification) => (
                                <Link
                                    key={notification.id}
                                    href={notification.link || '/notifications'}
                                    className={`${styles.notificationItem} ${!notification.read ? styles.unread : ''}`}
                                >
                                    <div className={styles.notificationItemContent}>
                                        <div className={styles.notificationItemIcon}>
                                            {notification.type === 'CASE' ? (
                                                <AlertCircle className="w-5 h-5 text-red-600" />
                                            ) : notification.type === 'MESSAGE' ? (
                                                <MessageSquare className="w-5 h-5 text-blue-600" />
                                            ) : (
                                                <Bell className="w-5 h-5 text-gray-600" />
                                            )}
                                        </div>
                                        <div className={styles.notificationItemText}>
                                            <p className={`${styles.notificationItemTitle} ${!notification.read ? styles.unread : ''}`}>
                                                {notification.title}
                                            </p>
                                            <p className={styles.notificationItemMessage}>
                                                {notification.message}
                                            </p>
                                            <p className={styles.notificationItemTime}>
                                                {new Date(notification.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                        {!notification.read && (
                                            <div className={styles.notificationItemBadge}></div>
                                        )}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

                {/* Recent Cases */}
                <div className={styles.cardContainer}>
                    <div className={styles.cardHeader}>
                        <h2 className={styles.cardTitle}>Recent Cases</h2>
                        <Link href="/hospital/cases" className={styles.cardActionLink}>
                            View All
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                    <div>
                        {recentCases.length === 0 ? (
                            <div className={styles.emptyState}>
                                <p className={styles.emptyStateText}>No cases assigned yet</p>
                            </div>
                        ) : (
                            <div>
                                {recentCases.map((caseItem) => (
                                    <div key={caseItem.id} className={styles.caseItem}>
                                        <div className={styles.caseItemInfo}>
                                            <p className={styles.caseItemTitle}>
                                                Case {caseItem.id.slice(0, 8)}
                                            </p>
                                            <p className={styles.caseItemDetails}>
                                                {caseItem.treatmentType || 'Treatment'} • {caseItem.destinationCity || 'Location'}
                                            </p>
                                            <p className={styles.caseItemDate}>
                                                {new Date(caseItem.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className={styles.caseItemActions}>
                                            <span
                                                className={`${styles.caseStatusBadge} ${
                                                    caseItem.status === 'PENDING'
                                                        ? styles.pending
                                                        : caseItem.status === 'SUBMITTED'
                                                        ? styles.submitted
                                                        : caseItem.status === 'APPROVED'
                                                        ? styles.approved
                                                        : styles.default
                                                }`}
                                            >
                                                {caseItem.status}
                                            </span>
                                            <Link
                                                href={`/hospital/cases/${caseItem.caseId}`}
                                                className={styles.caseViewLink}
                                            >
                                                View
                                                <ArrowRight className="w-4 h-4" />
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
