'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { Calendar, DollarSign, FileText, MessageSquare, TrendingUp, Clock, CheckCircle, XCircle, Bell, AlertCircle } from 'lucide-react';
import Link from 'next/link';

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
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout navLinks={hospitalNavLinks}>
            <div className="p-6 space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Hospital Dashboard</h1>
                    <p className="text-gray-500">Welcome back, {session?.user?.name}</p>
                </div>

                {/* Stats Grid */}
                {stats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-white p-6 rounded-lg shadow">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Total Cases</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.totalCases}</p>
                                </div>
                                <FileText className="w-10 h-10 text-blue-500" />
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-lg shadow">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Pending Quotes</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.pendingQuotes}</p>
                                </div>
                                <Clock className="w-10 h-10 text-yellow-500" />
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-lg shadow">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Active Cases</p>
                                    <p className="text-2xl font-bold text-gray-900">{stats.activeCases}</p>
                                </div>
                                <CheckCircle className="w-10 h-10 text-green-500" />
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-lg shadow">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        ${stats.totalRevenue.toLocaleString()}
                                    </p>
                                </div>
                                <DollarSign className="w-10 h-10 text-purple-500" />
                            </div>
                        </div>
                    </div>
                )}

                {/* Notifications Alert */}
                {unreadNotifications > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <Bell className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-blue-900">
                                        {unreadNotifications} New Notification{unreadNotifications !== 1 ? 's' : ''}
                                    </h3>
                                    <p className="text-sm text-blue-700">
                                        You have unread notifications. Check them out to stay updated.
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/notifications"
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                            >
                                View Notifications
                            </Link>
                        </div>
                    </div>
                )}

                {/* Recent Notifications */}
                {recentNotifications.length > 0 && (
                    <div className="bg-white rounded-lg shadow">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-semibold text-gray-900">Recent Notifications</h2>
                                <Link
                                    href="/notifications"
                                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    View All →
                                </Link>
                            </div>
                        </div>
                        <div className="p-6">
                            <div className="space-y-3">
                                {recentNotifications.slice(0, 5).map((notification) => (
                                    <Link
                                        key={notification.id}
                                        href={notification.link || '/notifications'}
                                        className={`block p-4 border rounded-lg hover:bg-gray-50 transition-colors ${
                                            !notification.read ? 'border-blue-200 bg-blue-50/50' : 'border-gray-200'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="flex-shrink-0 mt-0.5">
                                                {notification.type === 'CASE' ? (
                                                    <AlertCircle className="w-5 h-5 text-red-600" />
                                                ) : notification.type === 'MESSAGE' ? (
                                                    <MessageSquare className="w-5 h-5 text-blue-600" />
                                                ) : (
                                                    <Bell className="w-5 h-5 text-gray-600" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-sm font-medium ${!notification.read ? 'text-blue-900' : 'text-gray-900'}`}>
                                                    {notification.title}
                                                </p>
                                                <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                                    {notification.message}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-2">
                                                    {new Date(notification.createdAt).toLocaleString()}
                                                </p>
                                            </div>
                                            {!notification.read && (
                                                <div className="flex-shrink-0">
                                                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                                </div>
                                            )}
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Recent Cases */}
                <div className="bg-white rounded-lg shadow">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-gray-900">Recent Cases</h2>
                            <a
                                href="/hospital/cases"
                                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                            >
                                View All →
                            </a>
                        </div>
                    </div>
                    <div className="p-6">
                        {recentCases.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">No cases assigned yet</p>
                        ) : (
                            <div className="space-y-4">
                                {recentCases.map((caseItem) => (
                                    <div
                                        key={caseItem.id}
                                        className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                                    >
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                Case {caseItem.id.slice(0, 8)}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {caseItem.treatmentType || 'Treatment'} • {caseItem.destinationCity || 'Location'}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {new Date(caseItem.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                    caseItem.status === 'PENDING'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : caseItem.status === 'SUBMITTED'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : caseItem.status === 'APPROVED'
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}
                                            >
                                                {caseItem.status}
                                            </span>
                                            <a
                                                href={`/hospital/cases/${caseItem.caseId}`}
                                                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                                            >
                                                View →
                                            </a>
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
