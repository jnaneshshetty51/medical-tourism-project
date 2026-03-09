/**
 * Hospital App - Surgeons API Service
 */

import apiClient from './client';

export interface Surgeon {
  id: string;
  name: string;
  specialization: string;
  qualifications: string | null;
  experience: number | null;
  email: string | null;
  phone: string | null;
  isActive: boolean;
  languages: string[];
  workingDays: string[];
}

export interface SurgeonsResponse {
  surgeons: Surgeon[];
}

export interface SurgeonMetrics {
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  availableSlots: number;
  satisfactionRating: number | null;
  recentBookings: Array<{
    id: string;
    createdAt: string;
    treatmentType: string;
    bookingReference: string;
  }>;
}

export const surgeonsService = {
  /**
   * Get all surgeons
   */
  getAll: async (params?: {
    specialization?: string;
    isActive?: boolean;
  }): Promise<SurgeonsResponse> => {
    const response = await apiClient.get<SurgeonsResponse>('/api/hospital/surgeons', { params });
    return response.data;
  },

  /**
   * Get surgeon by ID
   */
  getById: async (id: string): Promise<{ surgeon: Surgeon }> => {
    const response = await apiClient.get<{ surgeon: Surgeon }>(`/api/hospital/surgeons/${id}`);
    return response.data;
  },

  /**
   * Create new surgeon
   */
  create: async (data: {
    name: string;
    specialization: string;
    qualifications?: string;
    experience?: number;
    email?: string;
    phone?: string;
    licenseNumber?: string;
    bio?: string;
    languages?: string[];
    workingDays?: string[];
    workingHours?: any;
  }): Promise<{ surgeon: Surgeon }> => {
    const response = await apiClient.post<{ surgeon: Surgeon }>('/api/hospital/surgeons', data);
    return response.data;
  },

  /**
   * Update surgeon
   */
  update: async (id: string, data: {
    name?: string;
    specialization?: string;
    qualifications?: string;
    experience?: number;
    email?: string;
    phone?: string;
    licenseNumber?: string;
    bio?: string;
    languages?: string[];
    workingDays?: string[];
    workingHours?: any;
    isActive?: boolean;
  }): Promise<{ surgeon: Surgeon }> => {
    const response = await apiClient.put<{ surgeon: Surgeon }>(`/api/hospital/surgeons/${id}`, data);
    return response.data;
  },

  /**
   * Get surgeon performance metrics
   */
  getMetrics: async (id: string): Promise<SurgeonMetrics> => {
    const response = await apiClient.get<SurgeonMetrics>(`/api/hospital/surgeons/${id}/metrics`);
    return response.data;
  },
};
