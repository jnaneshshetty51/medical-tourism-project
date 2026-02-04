/**
 * Doctor App - Settings API Service
 */

import apiClient from './client';

export interface DoctorSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  caseAssignment: boolean;
  opinionRequested: boolean;
  caseUpdated: boolean;
  messageNotifications: boolean;
  appointmentReminder: boolean;
  preferredLanguage: string;
  // Advanced preferences
  theme?: 'light' | 'dark' | 'system';
  fontSize?: 'small' | 'medium' | 'large';
  hapticFeedback?: boolean;
  animations?: boolean;
  autoRefresh?: boolean;
  autoRefreshInterval?: number; // in minutes
  offlineMode?: boolean;
  dataSync?: 'auto' | 'wifi-only' | 'manual';
  cacheEnabled?: boolean;
}

export interface SettingsResponse {
  settings: DoctorSettings;
}

export const settingsService = {
  /**
   * Get doctor settings
   */
  async get(): Promise<SettingsResponse> {
    const response = await apiClient.get<SettingsResponse>('/api/doctor/settings');
    return response.data;
  },

  /**
   * Update doctor settings
   */
  async update(settings: Partial<DoctorSettings>): Promise<{ success: boolean }> {
    const response = await apiClient.patch('/api/doctor/settings', settings);
    return response.data;
  },
};
