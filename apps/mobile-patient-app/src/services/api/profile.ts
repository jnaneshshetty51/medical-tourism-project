/**
 * Patient App - Profile API Service
 */

import apiClient from './client';

export interface Profile {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  country: string | null;
  city: string | null;
  address: string | null;
  emergencyContact: string | null;
  emergencyPhone: string | null;
  profilePhoto?: string;
  medicalHistory?: string;
  notificationPreferences?: any;
  preferredLanguage?: string;
}

export interface ProfileResponse {
  user: Profile;
}

export const profileService = {
  /**
   * Get profile
   */
  get: async (): Promise<ProfileResponse> => {
    const response = await apiClient.get<ProfileResponse>('/api/patient/profile');
    return response.data;
  },

  /**
   * Update profile
   */
  update: async (data: Partial<Profile>) => {
    const response = await apiClient.patch('/api/patient/profile', data);
    return response.data;
  },
};
