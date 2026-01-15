/**
 * Doctor App - Notifications API Service
 */

import apiClient from './client';

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  caseId?: string;
  case?: {
    id: string;
    treatmentType: string;
    referenceNumber: string;
  };
  metadata?: any;
}

export interface NotificationsResponse {
  notifications: Notification[];
  unreadCount: number;
}

export const notificationsService = {
  /**
   * Get all notifications
   */
  getAll: async (params?: {
    read?: boolean;
    type?: string;
  }): Promise<NotificationsResponse> => {
    const response = await apiClient.get<NotificationsResponse>('/api/doctor/notifications', { params });
    return response.data;
  },

  /**
   * Mark notification as read
   */
  markAsRead: async (notificationId: string): Promise<{ success: boolean }> => {
    const response = await apiClient.put(`/api/doctor/notifications/${notificationId}/read`);
    return response.data;
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async (): Promise<{ success: boolean }> => {
    const response = await apiClient.put('/api/doctor/notifications/read-all', {});
    return response.data;
  },

  /**
   * Register device for push notifications
   */
  registerDevice: async (data: {
    token: string;
    deviceId: string;
    platform: 'ios' | 'android' | 'web';
  }): Promise<{ success: boolean }> => {
    const response = await apiClient.post('/api/doctor/notifications/register-device', data);
    return response.data;
  },

  /**
   * Unregister device from push notifications
   */
  unregisterDevice: async (token: string): Promise<{ success: boolean }> => {
    const response = await apiClient.post('/api/doctor/notifications/unregister-device', { token });
    return response.data;
  },
};
