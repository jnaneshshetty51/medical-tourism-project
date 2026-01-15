/**
 * Hospital App - Notifications API Service
 */

import apiClient from './client';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  category: string;
  priority: string;
  read: boolean;
  createdAt: string;
  metadata?: any;
}

export interface NotificationsResponse {
  notifications: Notification[];
}

export const notificationsService = {
  /**
   * Get all notifications
   */
  getAll: async (params?: {
    read?: boolean;
    priority?: string;
    category?: string;
    type?: string;
  }): Promise<NotificationsResponse> => {
    const response = await apiClient.get<NotificationsResponse>('/api/hospital/notifications', { params });
    return response.data;
  },

  /**
   * Mark notifications as read/unread
   */
  markAsRead: async (notificationIds: string[], read: boolean = true) => {
    const response = await apiClient.patch('/api/hospital/notifications', {
      notificationIds,
      read,
    });
    return response.data;
  },

  /**
   * Delete notifications
   */
  delete: async (notificationIds: string[]) => {
    const response = await apiClient.delete('/api/hospital/notifications', {
      data: { notificationIds },
    });
    return response.data;
  },
};
