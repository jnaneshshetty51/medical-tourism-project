'use client';

import { useState, useEffect } from 'react';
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

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    read: '',
    priority: '',
    category: '',
    type: '',
  });

  useEffect(() => {
    fetchNotifications();
  }, [filters]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.read) params.append('read', filters.read);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.category) params.append('category', filters.category);
      if (filters.type) params.append('type', filters.type);

      const response = await fetch(`/api/admin/notifications?${params}`);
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

  const markAsRead = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/notifications/${id}/read`, {
        method: 'POST',
      });
      if (response.ok) {
        setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch('/api/admin/notifications/read-all', {
        method: 'POST',
      });
      if (response.ok) {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
      }
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return styles.urgent;
      case 'HIGH':
        return styles.high;
      default:
        return styles.normal;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'MESSAGE':
        return '💬';
      case 'APPOINTMENT':
        return '📅';
      case 'QUOTE':
        return '💰';
      case 'PAYMENT':
        return '💳';
      case 'DOCUMENT':
        return '📄';
      case 'CASE':
        return '📋';
      case 'ALERT':
        return '⚠️';
      default:
        return '🔔';
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Notifications Center</h1>
          <p className={styles.subtitle}>
            Platform-wide notifications and alerts ({unreadCount} unread)
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className={styles.markAllButton}>
            Mark All as Read
          </button>
        )}
      </div>

      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label>Status</label>
          <select
            value={filters.read}
            onChange={(e) => setFilters({ ...filters, read: e.target.value })}
          >
            <option value="">All</option>
            <option value="false">Unread</option>
            <option value="true">Read</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Priority</label>
          <select
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
          >
            <option value="">All Priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="NORMAL">Normal</option>
            <option value="LOW">Low</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Category</label>
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          >
            <option value="">All Categories</option>
            <option value="CASE_ASSIGNMENT">Case Assignment</option>
            <option value="QUOTE_UPDATE">Quote Update</option>
            <option value="PAYMENT">Payment</option>
            <option value="DOCUMENT">Document</option>
            <option value="MESSAGE">Message</option>
            <option value="SLA_BREACH">SLA Breach</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Type</label>
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          >
            <option value="">All Types</option>
            <option value="MESSAGE">Message</option>
            <option value="APPOINTMENT">Appointment</option>
            <option value="QUOTE">Quote</option>
            <option value="PAYMENT">Payment</option>
            <option value="DOCUMENT">Document</option>
            <option value="CASE">Case</option>
            <option value="ALERT">Alert</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading notifications...</div>
      ) : (
        <div className={styles.notificationsList}>
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`${styles.notificationCard} ${!notification.read ? styles.unread : ''}`}
              onClick={() => {
                if (!notification.read) markAsRead(notification.id);
                if (notification.link) window.location.href = notification.link;
              }}
            >
              <div className={styles.notificationIcon}>
                {getTypeIcon(notification.type)}
              </div>
              <div className={styles.notificationContent}>
                <div className={styles.notificationHeader}>
                  <h3 className={styles.notificationTitle}>{notification.title}</h3>
                  <span className={`${styles.priorityBadge} ${getPriorityColor(notification.priority)}`}>
                    {notification.priority}
                  </span>
                </div>
                <p className={styles.notificationMessage}>{notification.message}</p>
                <div className={styles.notificationMeta}>
                  <span className={styles.notificationDate}>
                    {new Date(notification.createdAt).toLocaleString()}
                  </span>
                  {notification.category && (
                    <span className={styles.categoryTag}>{notification.category}</span>
                  )}
                </div>
              </div>
              {!notification.read && <div className={styles.unreadDot} />}
            </div>
          ))}
          {notifications.length === 0 && (
            <div className={styles.empty}>
              <p>No notifications found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

