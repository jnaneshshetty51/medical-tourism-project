/**
 * Hospitals API Service
 */

import { apiClient } from './client';

export interface Hospital {
  id: string;
  name: string;
  email: string;
  country?: string;
  city?: string;
  status?: string;
  rating?: number;
  casesCount?: number;
  createdAt: string;
}

export interface HospitalFilters {
  country?: string;
  status?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface HospitalsResponse {
  hospitals: Hospital[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export const hospitalsService = {
  getAll: async (filters?: HospitalFilters): Promise<HospitalsResponse> => {
    return apiClient.get<HospitalsResponse>('/api/admin/hospitals', filters);
  },

  getById: async (id: string): Promise<Hospital> => {
    return apiClient.get<Hospital>(`/api/admin/hospitals/${id}`);
  },

  update: async (id: string, data: Partial<Hospital>): Promise<Hospital> => {
    return apiClient.patch<Hospital>(`/api/admin/hospitals/${id}`, data);
  },
};
