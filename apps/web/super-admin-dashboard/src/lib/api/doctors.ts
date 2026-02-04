/**
 * Doctors API Service for Super Admin Dashboard
 */

import { apiClient } from './client';

export interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  specialization: string;
  credentials: string[];
  licenseNumber: string;
  licenseStatus: 'VERIFIED' | 'PENDING' | 'REJECTED' | 'EXPIRED';
  hospitalId: string;
  hospitalName: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt: string;
  updatedAt: string;
}

export interface DoctorsResponse {
  doctors: Doctor[];
  total: number;
  page: number;
  limit: number;
}

export interface DoctorsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  hospitalId?: string;
  specialization?: string;
}

export const doctorsService = {
  getAll: async (params?: DoctorsQueryParams): Promise<DoctorsResponse> => {
    return apiClient.get<DoctorsResponse>('/api/admin/doctors', params);
  },

  getById: async (id: string): Promise<{ doctor: Doctor; performance: any; credentials: any[] }> => {
    return apiClient.get<{ doctor: Doctor; performance: any; credentials: any[] }>(`/api/admin/doctors/${id}`);
  },

  create: async (data: Partial<Doctor>): Promise<{ doctor: Doctor }> => {
    return apiClient.post<{ doctor: Doctor }>('/api/admin/doctors', data);
  },

  update: async (id: string, data: Partial<Doctor>): Promise<{ doctor: Doctor }> => {
    return apiClient.patch<{ doctor: Doctor }>(`/api/admin/doctors/${id}`, data);
  },

  activate: async (id: string): Promise<{ success: boolean }> => {
    return apiClient.post<{ success: boolean }>(`/api/admin/doctors/${id}/activate`);
  },

  deactivate: async (id: string, reason?: string): Promise<{ success: boolean }> => {
    return apiClient.post<{ success: boolean }>(`/api/admin/doctors/${id}/deactivate`, { reason });
  },

  verifyLicense: async (id: string): Promise<{ success: boolean; verification: any }> => {
    return apiClient.post<{ success: boolean; verification: any }>(`/api/admin/doctors/${id}/verify-license`);
  },
};
