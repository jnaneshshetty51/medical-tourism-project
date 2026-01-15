/**
 * Patients API Service
 */

import { apiClient } from './client';

export interface Patient {
  id: string;
  email: string;
  name?: string;
  country?: string;
  language?: string;
  consentStatus?: string;
  activeCasesCount?: number;
  pastCasesCount?: number;
  createdAt: string;
}

export interface PatientFilters {
  country?: string;
  consentStatus?: string;
  hasActiveCases?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface PatientsResponse {
  patients: Patient[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export const patientsService = {
  getAll: async (filters?: PatientFilters): Promise<PatientsResponse> => {
    return apiClient.get<PatientsResponse>('/api/admin/patients', filters);
  },

  getById: async (id: string): Promise<Patient> => {
    return apiClient.get<Patient>(`/api/admin/patients/${id}`);
  },

  update: async (id: string, data: Partial<Patient>): Promise<Patient> => {
    return apiClient.patch<Patient>(`/api/admin/patients/${id}`, data);
  },
};
