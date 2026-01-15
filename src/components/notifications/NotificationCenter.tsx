'use client';

import { useState, useEffect, useRef } from 'react';
import { Bell, X, Check, Settings, Mail, MessageSquare, Calendar, FileText, DollarSign, AlertCircle } from 'lucide-react';
import { useSession } from 'next-auth/react';

interface Notification {
    id: string;
    type: 'MESSAGE' | 'APPOINTMENT' | 'QUOTE' | 'PAYMENT' | 'DOCUMENT' | 'CASE' | 'SYSTEM';
    title: string;
    message: string;
    link?: string;
    read: boolean;
    createdAt: string;
    metadata?: any;
}

export function NotificationCenter() {
    const { data: session } = useSession();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [showPreferences, setShowPreferences] = useState(false);
    const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
    const dropdownRef = useRef<HTMLDivElement>(null);
    const streamRef = useRef<EventSource | null>(null);

    useEffect(() => {
        if (typeof window !== 'undefined' && 'Notification' in window) {
            setPermission(Notification.permission);
        }
        fetchNotifications();
        
        // Set up polling
        const interval = setInterval(fetchNotifications, 30000); // Every 30 seconds
        
        return () => clearInterval(interval);
    }, [session]);

    // Set up Server-Sent Events for real-time updates
    useEffect(() => {
        if (!session?.user?.id) return;

        const eventSource = new EventSource(`/api/notifications/stream?userId=${session.user.id}`);
        streamRef.current = eventSource;

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'notification' && data.notification) {
                    // Add new notification
                    setNotifications((prev) => [data.notification, ...prev]);
                    setUnreadCount((prev) => prev + 1);
                    
                    // Show browser notification if permission granted
                    if (permission === 'granted') {
                        showBrowserNotification(data.notification);
                    }
                    
                    // Refresh notifications list
                    fetchNotifications();
                }
            } catch (error) {
                console.error('Error parsing SSE notification:', error);
            }
        };

        eventSource.onerror = () => {
            eventSource.close();
            // Reconnect after 5 seconds
            setTimeout(() => {
                if (!streamRef.current) {
                    const newSource = new EventSource(`/api/notifications/stream?userId=${session.user.id}`);
                    streamRef.current = newSource;
                }
            }, 5000);
        };

        return () => {
            eventSource.close();
        };
    }, [session, permission]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const fetchNotifications = async () => {
        try {
            const res = await fetch('/api/notifications');
            if (res.ok) {
                const data = await res.json();
                setNotifications(data.notifications || []);
                setUnreadCount(data.unreadCount || 0);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    const markAsRead = async (notificationId: string) => {
        try {
            const res = await fetch(`/api/notifications/${notificationId}/read`, {
                method: 'POST',
            });
            if (res.ok) {
                setNotifications((prev) =>
                    prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
                );
                setUnreadCount((prev) => Math.max(0, prev - 1));
            }
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            const res = await fetch('/api/notifications/read-all', {
                method: 'POST',
            });
            if (res.ok) {
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                setUnreadCount(0);
            }
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    const requestBrowserPermission = async () => {
        if (typeof window === 'undefined' || !('Notification' in window)) return;
        const status = await Notification.requestPermission();
        setPermission(status);
    };

    const showBrowserNotification = (notification: Notification) => {
        if (typeof window === 'undefined' || !('Notification' in window)) return;
        if (Notification.permission !== 'granted') return;

        const browserNotification = new Notification(notification.title, {
            body: notification.message,
            icon: '/favicon.ico',
            tag: notification.id,
            requireInteraction: false,
        });

        browserNotification.onclick = () => {
            window.focus();
            if (notification.link) {
                window.location.href = notification.link;
            }
            browserNotification.close();
        };

        // Auto-close after 5 seconds
        setTimeout(() => {
            browserNotification.close();
        }, 5000);
    };

    const getNotificationIcon = (type: Notification['type']) => {
        switch (type) {
            case 'MESSAGE':
                return <MessageSquare className="w-5 h-5 text-primary" />;
            case 'APPOINTMENT':
                return <Calendar className="w-5 h-5 text-green-600" />;
            case 'QUOTE':
                return <FileText className="w-5 h-5 text-purple-600" />;
            case 'PAYMENT':
                return <DollarSign className="w-5 h-5 text-yellow-600" />;
            case 'DOCUMENT':
                return <FileText className="w-5 h-5 text-indigo-600" />;
            case 'CASE':
                return <AlertCircle className="w-5 h-5 text-red-600" />;
            default:
                return <Bell className="w-5 h-5 text-gray-600" />;
        }
    };

    const formatTimeAgo = (date: string) => {
        const now = new Date();
        const notificationDate = new Date(date);
        const diffMs = now.getTime() - notificationDate.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return notificationDate.toLocaleDateString();
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Notifications"
            >
                <Bell className="w-6 h-6" />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-[600px] flex flex-col">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
                            {unreadCount > 0 && (
                                <p className="text-sm text-gray-500">{unreadCount} unread</p>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllAsRead}
                                    className="text-xs text-primary hover:text-primary-dark font-medium"
                                >
                                    Mark all read
                                </button>
                            )}
                            <button
                                onClick={() => setShowPreferences(!showPreferences)}
                                className="p-1.5 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-100"
                                title="Notification Preferences"
                            >
                                <Settings className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-1.5 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-100"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Preferences Panel */}
                    {showPreferences && (
                        <NotificationPreferences
                            permission={permission}
                            onRequestPermission={requestBrowserPermission}
                            onClose={() => setShowPreferences(false)}
                        />
                    )}

                    {/* Notifications List */}
                    <div className="overflow-y-auto flex-1">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center text-gray-500">
                                <Bell className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                                <p>No notifications</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                {notifications.map((notification) => (
                                    <div
                                        key={notification.id}
                                        className={`p-4 hover:bg-gray-50 transition-colors ${
                                            !notification.read ? 'bg-primary/10/50' : ''
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="flex-shrink-0 mt-0.5">
                                                {getNotificationIcon(notification.type)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                {notification.link ? (
                                                    <a
                                                        href={notification.link}
                                                        onClick={() => markAsRead(notification.id)}
                                                        className="block"
                                                    >
                                                        <p className="text-sm font-medium text-gray-900">
                                                            {notification.title}
                                                        </p>
                                                        <p className="text-sm text-gray-600 mt-1">
                                                            {notification.message}
                                                        </p>
                                                    </a>
                                                ) : (
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900">
                                                            {notification.title}
                                                        </p>
                                                        <p className="text-sm text-gray-600 mt-1">
                                                            {notification.message}
                                                        </p>
                                                    </div>
                                                )}
                                                <p className="text-xs text-gray-400 mt-1">
                                                    {formatTimeAgo(notification.createdAt)}
                                                </p>
                                            </div>
                                            {!notification.read && (
                                                <button
                                                    onClick={() => markAsRead(notification.id)}
                                                    className="flex-shrink-0 p-1 text-gray-400 hover:text-primary rounded"
                                                    title="Mark as read"
                                                >
                                                    <Check className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                        <div className="p-3 border-t border-gray-200 text-center">
                            <a
                                href="/notifications"
                                className="text-sm text-primary hover:text-primary-dark font-medium"
                            >
                                View all notifications
                            </a>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

interface NotificationPreferencesProps {
    permission: NotificationPermission | 'unsupported';
    onRequestPermission: () => void;
    onClose: () => void;
}

function NotificationPreferences({ permission, onRequestPermission, onClose }: NotificationPreferencesProps) {
    const [preferences, setPreferences] = useState({
        email: true,
        sms: false,
        push: permission === 'granted',
        inApp: true,
        messageNotifications: true,
        appointmentNotifications: true,
        quoteNotifications: true,
        paymentNotifications: true,
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchPreferences();
    }, []);

    const fetchPreferences = async () => {
        try {
            const res = await fetch('/api/notifications/preferences');
            if (res.ok) {
                const data = await res.json();
                setPreferences(data.preferences || preferences);
            }
        } catch (error) {
            console.error('Error fetching preferences:', error);
        }
    };

    const savePreferences = async () => {
        setSaving(true);
        try {
            const res = await fetch('/api/notifications/preferences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ preferences }),
            });
            if (res.ok) {
                alert('Preferences saved successfully');
            }
        } catch (error) {
            console.error('Error saving preferences:', error);
            alert('Failed to save preferences');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-gray-900">Notification Preferences</h4>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                    <X className="w-4 h-4" />
                </button>
            </div>

            <div className="space-y-3">
                {/* Browser Notifications */}
                <div className="flex items-center justify-between">
                    <div>
                        <label className="text-sm font-medium text-gray-700">Browser Notifications</label>
                        <p className="text-xs text-gray-500">
                            {permission === 'granted' ? 'Enabled' : permission === 'denied' ? 'Blocked' : 'Not enabled'}
                        </p>
                    </div>
                    {permission !== 'granted' && permission !== 'unsupported' && (
                        <button
                            onClick={onRequestPermission}
                            className="px-3 py-1 text-xs bg-primary text-white rounded hover:bg-primary-dark"
                        >
                            Enable
                        </button>
                    )}
                </div>

                {/* Email Notifications */}
                <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700">Email Notifications</label>
                    <input
                        type="checkbox"
                        checked={preferences.email}
                        onChange={(e) => setPreferences({ ...preferences, email: e.target.checked })}
                        className="rounded border-gray-300 text-primary focus:ring-primary-light"
                    />
                </div>

                {/* SMS Notifications */}
                <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700">SMS Notifications</label>
                    <input
                        type="checkbox"
                        checked={preferences.sms}
                        onChange={(e) => setPreferences({ ...preferences, sms: e.target.checked })}
                        className="rounded border-gray-300 text-primary focus:ring-primary-light"
                    />
                </div>

                {/* In-App Notifications */}
                <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700">In-App Notifications</label>
                    <input
                        type="checkbox"
                        checked={preferences.inApp}
                        onChange={(e) => setPreferences({ ...preferences, inApp: e.target.checked })}
                        className="rounded border-gray-300 text-primary focus:ring-primary-light"
                    />
                </div>

                {/* Notification Types */}
                <div className="pt-2 border-t border-gray-200 space-y-2">
                    <p className="text-xs font-medium text-gray-500 uppercase">Notification Types</p>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-xs text-gray-700">Messages</label>
                            <input
                                type="checkbox"
                                checked={preferences.messageNotifications}
                                onChange={(e) =>
                                    setPreferences({ ...preferences, messageNotifications: e.target.checked })
                                }
                                className="rounded border-gray-300 text-primary focus:ring-primary-light"
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <label className="text-xs text-gray-700">Appointments</label>
                            <input
                                type="checkbox"
                                checked={preferences.appointmentNotifications}
                                onChange={(e) =>
                                    setPreferences({ ...preferences, appointmentNotifications: e.target.checked })
                                }
                                className="rounded border-gray-300 text-primary focus:ring-primary-light"
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <label className="text-xs text-gray-700">Quotes</label>
                            <input
                                type="checkbox"
                                checked={preferences.quoteNotifications}
                                onChange={(e) =>
                                    setPreferences({ ...preferences, quoteNotifications: e.target.checked })
                                }
                                className="rounded border-gray-300 text-primary focus:ring-primary-light"
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <label className="text-xs text-gray-700">Payments</label>
                            <input
                                type="checkbox"
                                checked={preferences.paymentNotifications}
                                onChange={(e) =>
                                    setPreferences({ ...preferences, paymentNotifications: e.target.checked })
                                }
                                className="rounded border-gray-300 text-primary focus:ring-primary-light"
                            />
                        </div>
                    </div>
                </div>

                <button
                    onClick={savePreferences}
                    disabled={saving}
                    className="w-full mt-3 px-4 py-2 bg-primary text-white text-sm rounded hover:bg-primary-dark disabled:opacity-50"
                >
                    {saving ? 'Saving...' : 'Save Preferences'}
                </button>
            </div>
        </div>
    );
}

