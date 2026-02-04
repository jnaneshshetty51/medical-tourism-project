/**
 * Profile API Service for Doctor Dashboard
 */

import { apiClient } from './client';

export interface DoctorProfile {
  user: {
    id: string;
    name?: string;
    email: string;
    phone?: string;
    preferredLanguage?: string;
  };
  doctor: {
    id: string;
    specialization?: string;
    qualifications?: string;
    experience?: number;
    hospital?: {
      id: string;
      name: string;
      city?: string;
    };
  };
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  preferredLanguage?: string;
}

export const profileService = {
  get: async (): Promise<DoctorProfile> => {
    const response = await apiClient.get<{ profile: DoctorProfile }>('/api/doctor/profile');
    return response.profile;
  },

  update: async (data: UpdateProfileRequest): Promise<DoctorProfile> => {
    const response = await apiClient.patch<{ profile: DoctorProfile }>('/api/doctor/profile', data);
    return response.profile;
  },
};
