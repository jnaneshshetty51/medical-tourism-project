/**
 * Doctor App - Profile API Service
 */

import apiClient from './client';

export interface DoctorProfile {
  user: {
    id: string;
    name: string | null;
    email: string;
    phone: string | null;
    preferredLanguage: string | null;
  };
  doctor: {
    id: string;
    userId: string;
    hospitalId: string;
    photoUrl: string | null;
    title: string | null;
    specialization: string;
    subSpecialty: string | null;
    medicalDegree: string | null;
    university: string | null;
    graduationYear: number | null;
    licenseNumber: string | null;
    yearsExperience: number | null;
    certifications: string | null; // JSON string
    memberships: string | null; // JSON string
    treatmentTypes: string | null; // JSON string
    languages: string | null; // JSON string
    bio: string | null;
    consultationFee: number | null;
    consultationCurrency: string | null;
    acceptsNewPatients: boolean;
    hospital: {
      id: string;
      name: string;
      city: string | null;
    } | null;
  };
}

export interface ProfileResponse {
  profile: DoctorProfile;
}

export interface UpdateProfileRequest {
  // User fields
  name?: string;
  phone?: string;
  password?: string;
  preferredLanguage?: string;
  // Doctor fields
  photoUrl?: string;
  title?: string;
  specialization?: string;
  subSpecialty?: string;
  medicalDegree?: string;
  university?: string;
  graduationYear?: number;
  licenseNumber?: string;
  yearsExperience?: number;
  certifications?: string[];
  memberships?: string[];
  treatmentTypes?: string[];
  languages?: string[];
  bio?: string;
  consultationFee?: number;
  consultationCurrency?: string;
  acceptsNewPatients?: boolean;
}

export const profileService = {
  /**
   * Get doctor profile
   */
  async get(): Promise<ProfileResponse> {
    const response = await apiClient.get<ProfileResponse>('/api/doctor/profile');
    return response.data;
  },

  /**
   * Update doctor profile
   */
  async update(data: UpdateProfileRequest): Promise<ProfileResponse> {
    const response = await apiClient.patch<ProfileResponse>('/api/doctor/profile', data);
    return response.data;
  },
};
