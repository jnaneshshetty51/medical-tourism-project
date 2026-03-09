/**
 * Hospital App - Profile API Service
 */

import apiClient from './client';

export interface HospitalProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  website: string | null;
  description: string | null;
  logo: string | null;
  specialties: string[];
  accreditations: string[];
  // New fields for Profile & Capability Management
  departments: string[];
  infrastructure: {
    totalBeds: number;
    icuBeds: number;
    operatingTheaters: number;
    specializedEquipment: string[];
  };
  documents: {
    accreditations: Array<{ name: string; url: string; expiry: string }>;
    licenses: Array<{ name: string; url: string; expiry: string }>;
  };
  doctors: { id: string; name: string; specialization: string; image?: string }[];
  facilities: string[];
  emergencyServices: boolean;
  approvalStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
}

export const profileService = {
  /**
   * Get hospital profile
   */
  get: async (): Promise<{ profile: HospitalProfile }> => {
    const response = await apiClient.get<{ profile: HospitalProfile }>('/api/hospital/profile');
    return response.data;
  },

  /**
   * Update hospital profile
   */
  update: async (data: Partial<HospitalProfile>): Promise<{ profile: HospitalProfile }> => {
    const response = await apiClient.patch<{ profile: HospitalProfile }>('/api/hospital/profile', data);
    return response.data;
  },

  /**
   * Upload hospital logo
   */
  uploadLogo: async (imageUri: string): Promise<{ logo: string }> => {
    const formData = new FormData();
    const filename = imageUri.split('/').pop() || `logo_${Date.now()}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('file', {
      uri: imageUri,
      name: filename,
      type,
    } as any);

    const response = await apiClient.post<{ logo: string }>('/api/hospital/profile/logo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
