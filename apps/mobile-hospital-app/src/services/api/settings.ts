/**
 * Hospital App - Settings API Service
 */

import apiClient from './client';

export interface HospitalSettings {
  id: string;
  name: string;
  overview: string | null;
  tagline: string | null;
  city: string | null;
  type: string | null;
  websiteUrl: string | null;
  accreditations: string | null;
  specialties: string | null;
  bedCount: number | null;
}

export interface SettingsResponse {
  hospital: HospitalSettings;
}

export interface NotificationPreferences {
  id: string;
  userId: string;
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
  digestTime: string | null;
  quietHoursEnabled: boolean;
  quietHoursStart: string | null;
  quietHoursEnd: string | null;
  soundEnabled: boolean;
}

export interface NotificationPreferencesResponse {
  preferences: NotificationPreferences;
}

export const settingsService = {
  /**
   * Get hospital settings
   */
  getSettings: async (): Promise<SettingsResponse> => {
    const response = await apiClient.get<SettingsResponse>('/api/hospital/settings');
    return response.data;
  },

  /**
   * Update hospital settings
   */
  updateSettings: async (data: Partial<HospitalSettings>) => {
    const response = await apiClient.patch('/api/hospital/settings', data);
    return response.data;
  },

  /**
   * Get notification preferences
   */
  getNotificationPreferences: async (): Promise<NotificationPreferencesResponse> => {
    const response = await apiClient.get<NotificationPreferencesResponse>(
      '/api/hospital/notifications/preferences'
    );
    return response.data;
  },

  /**
   * Update notification preferences
   */
  updateNotificationPreferences: async (
    data: Partial<NotificationPreferences>
  ): Promise<NotificationPreferencesResponse> => {
    const response = await apiClient.patch<NotificationPreferencesResponse>(
      '/api/hospital/settings/notifications',
      data
    );
    return response.data;
  },

  /**
   * Change password
   */
  changePassword: async (data: { currentPassword: string; newPassword: string }) => {
    const response = await apiClient.post('/api/auth/change-password', data);
    return response.data;
  },

  /**
   * Get 2FA status
   */
  get2FAStatus: async (): Promise<{ enabled: boolean }> => {
    const response = await apiClient.get<{ enabled: boolean }>('/api/user/two-factor/status');
    return response.data;
  },

  /**
   * Setup 2FA - Get QR code and secret
   */
  setup2FA: async (): Promise<{ secret: string; qrCodeUrl: string; manualEntryKey: string }> => {
    const response = await apiClient.get<{ secret: string; qrCodeUrl: string; manualEntryKey: string }>(
      '/api/user/two-factor/setup'
    );
    return response.data;
  },

  /**
   * Enable 2FA - Verify and enable
   */
  enable2FA: async (data: { secret: string; code: string }) => {
    const response = await apiClient.post('/api/user/two-factor/setup', data);
    return response.data;
  },

  /**
   * Disable 2FA
   */
  disable2FA: async () => {
    const response = await apiClient.post('/api/user/two-factor/disable');
    return response.data;
  },

  /**
   * Delete/deactivate account
   */
  deleteAccount: async (data: { password: string; reason?: string }) => {
    const response = await apiClient.post('/api/user/delete-account', data);
    return response.data;
  },
};
