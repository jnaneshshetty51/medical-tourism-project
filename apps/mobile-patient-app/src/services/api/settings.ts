/**
 * Patient App - Settings API Service
 */

import apiClient from './client';

export interface Settings {
  notificationPreferences: {
    // Channel preferences
    email: boolean;
    sms: boolean;
    push: boolean;
    inApp: boolean;
    // Event-specific preferences
    caseUpdates: boolean;
    quotes: boolean;
    quoteRejected: boolean;
    messages: boolean;
    payments: boolean;
    documents: boolean;
    appointments: boolean;
    tasks: boolean;
    // Digest preferences
    dailyDigest: boolean;
    weeklyDigest: boolean;
    digestTime?: string;
    // Quiet hours
    quietHoursEnabled: boolean;
    quietHoursStart?: string;
    quietHoursEnd?: string;
  };
  language: string;
  privacy: {
    profileVisible: boolean;
    shareMedicalHistory: boolean;
    shareContactInfo: boolean;
    shareWithHospitals: boolean;
    shareWithDoctors: boolean;
    allowDataAnalytics: boolean;
    showInDirectory: boolean;
  };
  twoFactorEnabled: boolean;
}

export interface SettingsResponse {
  settings: Settings;
}

export const settingsService = {
  /**
   * Get settings
   */
  get: async (): Promise<SettingsResponse> => {
    const response = await apiClient.get<SettingsResponse>('/api/patient/settings');
    return response.data;
  },

  /**
   * Update settings
   */
  update: async (data: Partial<Settings>) => {
    const response = await apiClient.put('/api/patient/settings', data);
    return response.data;
  },

  /**
   * Change password
   */
  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }) => {
    const response = await apiClient.post('/api/patient/settings/change-password', data);
    return response.data;
  },
};
