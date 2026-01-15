/**
 * Patient App - Hospitals Discovery API Service
 */

import { apiClient } from './client';

export interface Hospital {
  id: string;
  name: string;
  slug: string;
  location: string;
  city: string;
  country: string;
  description: string;
  accreditations: string[];
  facilities: string[];
  images: string[];
  stats: {
    beds: number;
    founded: number;
    specialties: number;
  };
  rating: number;
  reviewsCount: number;
  successRate?: number;
  imageUrl?: string;
}

export interface HospitalReview {
  id: string;
  patientName: string;
  rating: number;
  comment: string;
  date: string;
  treatmentType?: string;
}

export interface HospitalsResponse {
  hospitals: Hospital[];
}

export interface HospitalDetailResponse {
  hospital: Hospital & {
    reviews: HospitalReview[];
    doctors: Array<{
      id: string;
      name: string;
      specialty: string;
      rating: number;
      imageUrl?: string;
    }>;
    successRates: {
      treatmentType: string;
      rate: number;
      casesCount: number;
    }[];
  };
}

export const hospitalsDiscoveryService = {
  /**
   * Get hospitals filtered by treatment
   */
  getByTreatment: async (treatmentId: string): Promise<Hospital[]> => {
    const response = await apiClient.get<HospitalsResponse>(`/hospitals/by-treatment/${treatmentId}`);
    return response.hospitals;
  },

  /**
   * Get hospital details with reviews and success rates
   */
  getDetail: async (hospitalId: string): Promise<HospitalDetailResponse['hospital']> => {
    const response = await apiClient.get<HospitalDetailResponse>(`/hospitals/${hospitalId}`);
    return response.hospital;
  },

  /**
   * Get hospital by slug (public route)
   */
  getBySlug: async (slug: string): Promise<HospitalDetailResponse['hospital']> => {
    const response = await apiClient.get<HospitalDetailResponse>(`/hospitals/${slug}`);
    return response.hospital;
  },
};
