/**
 * Patient App - Doctors Discovery API Service
 */

import { apiClient } from './client';

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospitalId: string;
  hospitalName: string;
  experience: number;
  languages: string[];
  bio: string;
  imageUrl?: string;
  rating: number;
  reviewsCount: number;
  expertise: string[];
  isAvailable: boolean;
}

export interface DoctorReview {
  id: string;
  patientName: string;
  rating: number;
  comment: string;
  date: string;
  treatmentType?: string;
}

export interface DoctorsResponse {
  doctors: Doctor[];
}

export interface DoctorDetailResponse {
  doctor: Doctor & {
    reviews: DoctorReview[];
    hospital: {
      id: string;
      name: string;
      location: string;
    };
  };
}

export interface ConsultationRequest {
  doctorId: string;
  treatmentId?: string;
  hospitalId?: string;
  preferredDate?: string;
  notes?: string;
}

export const doctorsDiscoveryService = {
  /**
   * Get doctors filtered by hospital and/or treatment
   */
  browse: async (params: {
    hospitalId?: string;
    treatmentId?: string;
    specialty?: string;
  }): Promise<Doctor[]> => {
    const response = await apiClient.get<DoctorsResponse>('/doctors', { params });
    return response.doctors;
  },

  /**
   * Get doctor details with reviews
   */
  getDetail: async (doctorId: string): Promise<DoctorDetailResponse['doctor']> => {
    const response = await apiClient.get<DoctorDetailResponse>(`/doctors/${doctorId}`);
    return response.doctor;
  },

  /**
   * Request consultation with a doctor
   */
  requestConsultation: async (request: ConsultationRequest): Promise<{ success: boolean; message: string }> => {
    const response = await apiClient.post<{ success: boolean; message: string }>('/doctors/consultation-request', request);
    return response;
  },
};
