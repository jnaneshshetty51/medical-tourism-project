/**
 * Hospital App - Doctors API Service
 */

import apiClient from './client';

export interface Doctor {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  title: string | null;
  specialization: string;
  subSpecialty: string | null;
  yearsExperience: number | null;
  isAvailable: boolean;
  isVerified: boolean;
  consultationFee: number | null;
  certifications: string[];
  languages: string[];
  treatmentTypes: string[];
}

export interface DoctorsResponse {
  doctors: Doctor[];
}

export const doctorsService = {
  /**
   * Get all doctors
   */
  getAll: async (params?: {
    specialization?: string;
    isAvailable?: boolean;
  }): Promise<DoctorsResponse> => {
    const response = await apiClient.get<DoctorsResponse>('/api/hospital/doctors', { params });
    return response.data;
  },

  /**
   * Get doctor by ID
   */
  getById: async (id: string): Promise<{ doctor: Doctor }> => {
    const response = await apiClient.get<{ doctor: Doctor }>(`/api/hospital/doctors/${id}`);
    return response.data;
  },

  /**
   * Get doctor performance metrics
   */
  getMetrics: async (id: string): Promise<{
    totalCases: number;
    activeCases: number;
    completedCases: number;
    avgResponseTime: number | null;
    satisfactionRating: number | null;
    recentAssignments: Array<{
      id: string;
      assignedAt: string;
      case: {
        id: string;
        treatmentType: string;
        caseReference: string;
      };
    }>;
  }> => {
    const response = await apiClient.get(`/api/hospital/doctors/${id}/metrics`);
    return response.data;
  },

  /**
   * Create new doctor
   */
  create: async (data: {
    name: string;
    specialization: string;
    email?: string;
    phone?: string;
    title?: string;
    subSpecialty?: string;
    yearsExperience?: number;
    consultationFee?: number;
    certifications?: string[];
    languages?: string[];
    treatmentTypes?: string[];
    isAvailable?: boolean;
  }): Promise<{ doctor: Doctor }> => {
    const response = await apiClient.post<{ doctor: Doctor }>('/api/hospital/doctors', data);
    return response.data;
  },

  /**
   * Update doctor
   */
  update: async (id: string, data: Partial<Doctor>) => {
    const response = await apiClient.put(`/api/hospital/doctors/${id}`, data);
    return response.data;
  },

  /**
   * Get assignments for a doctor
   */
  getAssignments: async (id: string): Promise<{
    assignments: Array<{
      id: string;
      caseId: string;
      role: 'PRIMARY' | 'ASSISTANT' | 'CONSULTANT';
      assignedAt: string;
      case: {
        id: string;
        caseReference: string;
        treatmentType: string;
        status: string;
        patient: {
          name: string;
          country: string | null;
        };
      };
    }>;
  }> => {
    const response = await apiClient.get(`/api/hospital/doctors/${id}/assignments`);
    return response.data;
  },

  /**
   * Get testimonials for a doctor
   */
  getTestimonials: async (id: string): Promise<{
    testimonials: Array<{
      id: string;
      patientName: string;
      rating: number;
      title: string | null;
      content: string;
      treatmentType: string | null;
      treatmentDate: string | null;
      isVerified: boolean;
      isPublished: boolean;
      createdAt: string;
    }>;
  }> => {
    const response = await apiClient.get(`/api/hospital/doctors/${id}/testimonials`);
    return response.data;
  },
};
