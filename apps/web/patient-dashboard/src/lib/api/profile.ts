/**
 * Profile API Service for Patient Dashboard
 */

import { apiClient } from './client';

export interface Profile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  country?: string;
  city?: string;
  address?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  preferredLanguage?: string;
  twoFactorEnabled?: boolean;
  profileCompleted?: boolean;
  notificationPreferences?: any;
  patientProfile?: {
    age?: number;
    medicalHistory?: any;
  };
}

export interface ProfileResponse {
  user: Profile;
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  country?: string;
  city?: string;
  address?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  preferredLanguage?: string;
  notificationPreferences?: any;
  password?: string;
  currentPassword?: string;
}

export const profileService = {
  get: async (): Promise<ProfileResponse> => {
    return apiClient.get<ProfileResponse>('/api/patient/profile');
  },

  update: async (data: UpdateProfileRequest): Promise<ProfileResponse> => {
    return apiClient.patch<ProfileResponse>('/api/patient/profile', data);
  },
};
