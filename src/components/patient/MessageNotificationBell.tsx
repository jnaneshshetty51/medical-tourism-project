'use client';

import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import styles from './MessageNotificationBell.module.css';

interface CaseNotification {
    caseId: string;
    label: string;
    unreadCount: number;
    lastMessageAt: string;
}

interface NotificationResponse {
    totalUnread: number;
    cases: CaseNotification[];
}

export function MessageNotificationBell() {
    const [data, setData] = useState<NotificationResponse>({ totalUnread: 0, cases: [] });
    const [open, setOpen] = useState(false);
    const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
    const streamRef = useRef<EventSource | null>(null);

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30_000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (!('Notification' in window)) {
            setPermission('unsupported');
            return;
        }
        setPermission(Notification.permission);
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        const source = new EventSource('/api/patient/messages/notifications/stream');
        streamRef.current = source;

        source.onmessage = (event) => {
            if (!event.data) return;
            try {
                const payload = JSON.parse(event.data);
                if (payload.type === 'message') {
                    fetchNotifications();
                    triggerBrowserNotification(payload.message);
                }
            } catch (error) {
                console.error('Failed to parse notification payload', error);
            }
        };

        source.onerror = () => {
            source.close();
            streamRef.current = null;
            setTimeout(() => {
                if (!streamRef.current) {
                    streamRef.current = new EventSource('/api/patient/messages/notifications/stream');
                }
            }, 5000);
        };

        return () => {
            source.close();
            streamRef.current = null;
        };
    }, [permission]);

    const fetchNotifications = async () => {
        try {
            const res = await fetch('/api/patient/messages/notifications', { cache: 'no-store' });
            if (!res.ok) return;
            const payload = (await res.json()) as NotificationResponse;
            setData(payload);
        } catch (error) {
            console.error('Unable to load message notifications', error);
        }
    };

    const requestNotificationPermission = async () => {
        if (typeof window === 'undefined' || !('Notification' in window)) return;
        const status = await Notification.requestPermission();
        setPermission(status);
    };

    const triggerBrowserNotification = (message: any) => {
        if (permission !== 'granted') return;
        try {
            new Notification(`New message from ${message.senderName}`, {
                body: message.content.slice(0, 140),
                tag: message.caseId,
            });
        } catch (error) {
            console.error('Failed to show browser notification', error);
        }
    };

    return (
        <div className={styles.wrapper}>
            <button
                type="button"
                className={styles.bellButton}
                onClick={() => setOpen((prev) => !prev)}
                aria-label="View message notifications"
            >
                <Bell className={styles.icon} />
                {data.totalUnread > 0 && <span className={styles.badge}>{data.totalUnread}</span>}
            </button>

            {open && (
                <div className={styles.dropdown}>
                    <div className={styles.dropdownHeader}>
                        <div>
                            <p className={styles.dropdownTitle}>Messages</p>
                            <p className={styles.dropdownSubtitle}>
                                {data.totalUnread > 0 ? `${data.totalUnread} unread message(s)` : 'All caught up'}
                            </p>
                        </div>
                        {permission !== 'granted' && permission !== 'unsupported' && (
                            <button className={styles.enableButton} onClick={requestNotificationPermission}>
                                Enable Alerts
                            </button>
                        )}
                    </div>
                    <div className={styles.caseList}>
                        {data.cases.length === 0 ? (
                            <p className={styles.emptyState}>No unread conversations.</p>
                        ) : (
                            data.cases.map((item) => (
                                <a
                                    key={item.caseId}
                                    href={`/patient/messages?caseId=${item.caseId}`}
                                    className={styles.caseItem}
                                >
                                    <div>
                                        <p className={styles.caseLabel}>{item.label}</p>
                                        <p className={styles.caseMeta}>
                                            Last update {new Date(item.lastMessageAt).toLocaleString()}
                                        </p>
                                    </div>
                                    <span className={styles.caseBadge}>{item.unreadCount}</span>
                                </a>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

