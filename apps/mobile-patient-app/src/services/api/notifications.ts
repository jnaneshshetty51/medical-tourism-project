/**
 * Patient App - Notifications API Service
 */

import apiClient from './client';

export type NotificationChannel = 'IN_APP' | 'EMAIL' | 'WHATSAPP';
export type NotificationType = 'CASE_UPDATE' | 'QUOTE_RECEIVED' | 'APPOINTMENT' | 'MESSAGE' | 'PAYMENT' | 'DOCUMENT' | 'OPINION' | 'TRAVEL' | 'FOLLOWUP';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  createdAt: string;
  link?: string;
  metadata?: any;
  channels: NotificationChannel[]; // New field for multi-channel support
}

export interface NotificationsResponse {
  notifications: Notification[];
  unreadCount: number;
}

// Mock Data
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    type: 'PAYMENT',
    title: 'Payment Due: Surgery Deposit',
    message: 'Your 20% admission deposit is due by Jan 25th to secure your slot.',
    read: false,
    priority: 'HIGH',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
    channels: ['IN_APP', 'WHATSAPP', 'EMAIL'],
    link: '/(tabs)/payments/due'
  },
  {
    id: '2',
    type: 'OPINION',
    title: 'Medical Opinion Ready',
    message: 'Dr. Rajesh Kumar has submitted your treatment plan. Please review it.',
    read: false,
    priority: 'HIGH',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    channels: ['IN_APP', 'EMAIL'],
    link: '/(tabs)/cases/123/opinion'
  },
  {
    id: '3',
    type: 'DOCUMENT',
    title: 'Missing Document',
    message: 'Please upload your latest Echocardiogram report.',
    read: true,
    priority: 'MEDIUM',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    channels: ['IN_APP'],
    link: '/(tabs)/cases/123/documents'
  },
  {
    id: '4',
    type: 'TRAVEL',
    title: 'Flight Details Needed',
    message: 'Visa approved! Please submit your flight details to arrange pickup.',
    read: true,
    priority: 'MEDIUM',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
    channels: ['IN_APP', 'EMAIL'],
    link: '/(tabs)/cases/123/travel'
  },
  {
    id: '5',
    type: 'FOLLOWUP',
    title: 'Appointment Reminder',
    message: 'Video consultation with Dr. Kumar tomorrow at 10:00 AM.',
    read: true,
    priority: 'LOW',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), // 3 days ago
    channels: ['IN_APP', 'WHATSAPP'],
    link: '/(tabs)/cases/123/follow_up'
  }
];

export const notificationsService = {
  /**
   * Get all notifications (Mocked)
   */
  getAll: async (params?: {
    read?: boolean;
    type?: string;
  }): Promise<NotificationsResponse> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    let filtered = [...MOCK_NOTIFICATIONS];
    if (params?.read !== undefined) {
      filtered = filtered.filter(n => n.read === params.read);
    }

    return {
      notifications: filtered,
      unreadCount: filtered.filter(n => !n.read).length
    };
  },

  /**
   * Mark notifications as read (Mocked)
   */
  markAsRead: async (ids: string[]) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    MOCK_NOTIFICATIONS.forEach(n => {
      if (ids.includes(n.id)) {
        n.read = true;
      }
    });
    return { success: true };
  },

  /**
   * Register push token
   */
  registerPushToken: async (token: string) => {
    const response = await apiClient.post('/api/patient/push-token', { token });
    return response.data;
  },
};
