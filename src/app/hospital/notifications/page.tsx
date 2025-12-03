'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './notifications.module.css';

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  priority: string;
  category?: string;
  read: boolean;
  createdAt: string;
  clickedAt?: string;
}

interface Preferences {
  emailEnabled: boolean;
  pushEnabled: boolean;
  smsEnabled: boolean;
  inAppEnabled: boolean;
  caseAssignment: boolean;
  quoteAccepted: boolean;
  quoteRejected: boolean;
  paymentReceived: boolean;
  documentUploaded: boolean;
  urgentMessage: boolean;
  slaBreach: boolean;
  appointmentReminder: boolean;
  leadActivity: boolean;
  taskDue: boolean;
  dailyDigest: boolean;
  weeklyDigest: boolean;
  digestTime?: string;
  quietHoursEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  soundEnabled: boolean;
}

export default function NotificationsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'notifications' | 'preferences'>('notifications');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ unreadOnly: false, category: '' });
  const [pushSupported, setPushSupported] = useState(false);
  const [pushSubscribed, setPushSubscribed] = useState(false);

  useEffect(() => {
    fetchNotifications();
    fetchPreferences();
    checkPushSupport();
  }, [filter]);

  const checkPushSupport = () => {
    if ('Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window) {
      setPushSupported(true);
      checkPushSubscription();
    }
  };

  const checkPushSubscription = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      setPushSubscribed(!!subscription);
    } catch (error) {
      console.error('Error checking push subscription:', error);
    }
  };

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter.unreadOnly) params.append('unreadOnly', 'true');
      if (filter.category) params.append('category', filter.category);

      const response = await fetch(`/api/hospital/notifications?${params}`);
      const data = await response.json();

      if (response.ok) {
        setNotifications(data.notifications || []);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPreferences = async () => {
    try {
      const response = await fetch('/api/hospital/notifications/preferences');
      const data = await response.json();

      if (response.ok) {
        setPreferences(data.preferences);
      }
    } catch (error) {
      console.error('Error fetching preferences:', error);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await fetch('/api/hospital/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationIds: [notificationId] }),
      });
      fetchNotifications();
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await fetch('/api/hospital/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true }),
      });
      fetchNotifications();
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleUpdatePreferences = async (updates: Partial<Preferences>) => {
    try {
      const response = await fetch('/api/hospital/notifications/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...preferences, ...updates }),
      });

      if (response.ok) {
        setPreferences({ ...preferences, ...updates } as Preferences);
        alert('Preferences updated!');
      }
    } catch (error) {
      console.error('Error updating preferences:', error);
    }
  };

  const handleEnablePush = async () => {
    try {
      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        const registration = await navigator.serviceWorker.ready;
        
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(
            process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || ''
          ),
        });

        // Send subscription to server
        await fetch('/api/hospital/notifications/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subscription,
            deviceName: navigator.userAgent,
          }),
        });

        setPushSubscribed(true);
        alert('Push notifications enabled!');
      } else {
        alert('Permission denied for notifications');
      }
    } catch (error) {
      console.error('Error enabling push:', error);
      alert('Failed to enable push notifications');
    }
  };

  const urlBase64ToUint8Array = (base64String: string) => {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return styles.urgent;
      case 'HIGH':
        return styles.high;
      case 'NORMAL':
        return styles.normal;
      default:
        return styles.low;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Notifications & Alerts</h1>
          <p className={styles.subtitle}>
            {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
          </p>
        </div>
        {unreadCount > 0 && (
          <button className={styles.markAllButton} onClick={handleMarkAllAsRead}>
            Mark All as Read
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${
            activeTab === 'notifications' ? styles.activeTab : ''
          }`}
          onClick={() => setActiveTab('notifications')}
        >
          🔔 Notifications {unreadCount > 0 && `(${unreadCount})`}
        </button>
        <button
          className={`${styles.tab} ${
            activeTab === 'preferences' ? styles.activeTab : ''
          }`}
          onClick={() => setActiveTab('preferences')}
        >
          ⚙️ Preferences
        </button>
      </div>

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className={styles.content}>
          {/* Filters */}
          <div className={styles.filters}>
            <label className={styles.filterCheckbox}>
              <input
                type="checkbox"
                checked={filter.unreadOnly}
                onChange={(e) =>
                  setFilter({ ...filter, unreadOnly: e.target.checked })
                }
              />
              <span>Show unread only</span>
            </label>

            <select
              value={filter.category}
              onChange={(e) => setFilter({ ...filter, category: e.target.value })}
              className={styles.filterSelect}
            >
              <option value="">All Categories</option>
              <option value="CASE_ASSIGNMENT">Case Assignment</option>
              <option value="QUOTE_UPDATE">Quote Update</option>
              <option value="PAYMENT">Payment</option>
              <option value="DOCUMENT">Document</option>
              <option value="MESSAGE">Message</option>
              <option value="SLA_BREACH">SLA Breach</option>
              <option value="SYSTEM">System</option>
            </select>
          </div>

          {/* Notifications List */}
          <div className={styles.notificationsList}>
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`${styles.notificationCard} ${
                  !notif.read ? styles.unread : ''
                } ${getPriorityColor(notif.priority)}`}
                onClick={() => {
                  if (notif.link) {
                    handleMarkAsRead(notif.id);
                    router.push(notif.link);
                  } else {
                    handleMarkAsRead(notif.id);
                  }
                }}
              >
                <div className={styles.notifHeader}>
                  <div className={styles.notifTitle}>
                    {notif.priority === 'URGENT' && '🚨 '}
                    {notif.priority === 'HIGH' && '⚠️ '}
                    {notif.title}
                  </div>
                  <div className={styles.notifTime}>
                    {getTimeAgo(notif.createdAt)}
                  </div>
                </div>
                <div className={styles.notifMessage}>{notif.message}</div>
                {notif.category && (
                  <div className={styles.notifCategory}>
                    {notif.category.replace(/_/g, ' ')}
                  </div>
                )}
                {!notif.read && (
                  <div className={styles.unreadIndicator}>New</div>
                )}
              </div>
            ))}

            {notifications.length === 0 && (
              <div className={styles.empty}>
                <p>No notifications</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && preferences && (
        <div className={styles.content}>
          <div className={styles.preferencesSection}>
            <h2>Notification Channels</h2>
            <div className={styles.channelPrefs}>
              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.pushEnabled}
                  onChange={(e) =>
                    handleUpdatePreferences({ pushEnabled: e.target.checked })
                  }
                />
                <div className={styles.prefInfo}>
                  <strong>🔔 Push Notifications</strong>
                  <span>Browser notifications on desktop and mobile</span>
                </div>
              </label>

              {pushSupported && preferences.pushEnabled && (
                <div className={styles.pushSetup}>
                  {pushSubscribed ? (
                    <div className={styles.pushStatus}>
                      ✓ Push notifications are enabled
                    </div>
                  ) : (
                    <button
                      className={styles.enablePushButton}
                      onClick={handleEnablePush}
                    >
                      Enable Push Notifications
                    </button>
                  )}
                </div>
              )}

              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.emailEnabled}
                  onChange={(e) =>
                    handleUpdatePreferences({ emailEnabled: e.target.checked })
                  }
                />
                <div className={styles.prefInfo}>
                  <strong>📧 Email Notifications</strong>
                  <span>Receive notifications via email</span>
                </div>
              </label>

              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.smsEnabled}
                  onChange={(e) =>
                    handleUpdatePreferences({ smsEnabled: e.target.checked })
                  }
                />
                <div className={styles.prefInfo}>
                  <strong>📱 SMS Alerts</strong>
                  <span>Critical alerts via SMS</span>
                </div>
              </label>
            </div>
          </div>

          <div className={styles.preferencesSection}>
            <h2>Alert Types</h2>
            <div className={styles.alertPrefs}>
              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.caseAssignment}
                  onChange={(e) =>
                    handleUpdatePreferences({ caseAssignment: e.target.checked })
                  }
                />
                <span>🏥 New Case Assignment</span>
              </label>

              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.quoteAccepted}
                  onChange={(e) =>
                    handleUpdatePreferences({ quoteAccepted: e.target.checked })
                  }
                />
                <span>✅ Quote Accepted</span>
              </label>

              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.quoteRejected}
                  onChange={(e) =>
                    handleUpdatePreferences({ quoteRejected: e.target.checked })
                  }
                />
                <span>❌ Quote Rejected</span>
              </label>

              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.paymentReceived}
                  onChange={(e) =>
                    handleUpdatePreferences({ paymentReceived: e.target.checked })
                  }
                />
                <span>💰 Payment Received</span>
              </label>

              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.documentUploaded}
                  onChange={(e) =>
                    handleUpdatePreferences({ documentUploaded: e.target.checked })
                  }
                />
                <span>📄 Document Uploaded</span>
              </label>

              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.urgentMessage}
                  onChange={(e) =>
                    handleUpdatePreferences({ urgentMessage: e.target.checked })
                  }
                />
                <span>🚨 Urgent Messages</span>
              </label>

              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.slaBreach}
                  onChange={(e) =>
                    handleUpdatePreferences({ slaBreach: e.target.checked })
                  }
                />
                <span>⚠️ SLA Breach Warnings</span>
              </label>

              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.appointmentReminder}
                  onChange={(e) =>
                    handleUpdatePreferences({
                      appointmentReminder: e.target.checked,
                    })
                  }
                />
                <span>📅 Appointment Reminders</span>
              </label>

              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.leadActivity}
                  onChange={(e) =>
                    handleUpdatePreferences({ leadActivity: e.target.checked })
                  }
                />
                <span>🎯 Lead Activity</span>
              </label>

              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.taskDue}
                  onChange={(e) =>
                    handleUpdatePreferences({ taskDue: e.target.checked })
                  }
                />
                <span>✔️ Task Due Reminders</span>
              </label>
            </div>
          </div>

          <div className={styles.preferencesSection}>
            <h2>Digest Emails</h2>
            <div className={styles.digestPrefs}>
              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.dailyDigest}
                  onChange={(e) =>
                    handleUpdatePreferences({ dailyDigest: e.target.checked })
                  }
                />
                <div className={styles.prefInfo}>
                  <strong>📬 Daily Digest</strong>
                  <span>Receive a daily summary of all notifications</span>
                </div>
              </label>

              {preferences.dailyDigest && (
                <div className={styles.digestTime}>
                  <label>Send at:</label>
                  <input
                    type="time"
                    value={preferences.digestTime || '09:00'}
                    onChange={(e) =>
                      handleUpdatePreferences({ digestTime: e.target.value })
                    }
                  />
                </div>
              )}

              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.weeklyDigest}
                  onChange={(e) =>
                    handleUpdatePreferences({ weeklyDigest: e.target.checked })
                  }
                />
                <div className={styles.prefInfo}>
                  <strong>📅 Weekly Digest</strong>
                  <span>Receive a weekly summary every Monday</span>
                </div>
              </label>
            </div>
          </div>

          <div className={styles.preferencesSection}>
            <h2>Quiet Hours</h2>
            <div className={styles.quietHours}>
              <label className={styles.prefItem}>
                <input
                  type="checkbox"
                  checked={preferences.quietHoursEnabled}
                  onChange={(e) =>
                    handleUpdatePreferences({
                      quietHoursEnabled: e.target.checked,
                    })
                  }
                />
                <div className={styles.prefInfo}>
                  <strong>🌙 Enable Quiet Hours</strong>
                  <span>Don't send notifications during specific hours</span>
                </div>
              </label>

              {preferences.quietHoursEnabled && (
                <div className={styles.timeRange}>
                  <div>
                    <label>From:</label>
                    <input
                      type="time"
                      value={preferences.quietHoursStart || '22:00'}
                      onChange={(e) =>
                        handleUpdatePreferences({
                          quietHoursStart: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label>To:</label>
                    <input
                      type="time"
                      value={preferences.quietHoursEnd || '08:00'}
                      onChange={(e) =>
                        handleUpdatePreferences({ quietHoursEnd: e.target.value })
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className={styles.preferencesSection}>
            <h2>Other Settings</h2>
            <label className={styles.prefItem}>
              <input
                type="checkbox"
                checked={preferences.soundEnabled}
                onChange={(e) =>
                  handleUpdatePreferences({ soundEnabled: e.target.checked })
                }
              />
              <div className={styles.prefInfo}>
                <strong>🔊 Notification Sound</strong>
                <span>Play sound for new notifications</span>
              </div>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return date.toLocaleDateString();
}

