/**
 * Cases API Service for Doctor Dashboard
 */

import { apiClient } from './client';

export interface Case {
  id: string;
  treatmentType?: string;
  status: string;
  stage: string;
  patient: {
    name: string;
    email: string;
    country?: string;
  };
  assignedAt: string;
  createdAt: string;
}

export interface CasesResponse {
  cases: Case[];
  total: number;
  page: number;
  pageSize: number;
}

export const casesService = {
  getAll: async (params?: {
    status?: string;
    page?: number;
    pageSize?: number;
  }): Promise<CasesResponse> => {
    return apiClient.get<CasesResponse>('/api/doctor/cases', params);
  },

  getById: async (id: string): Promise<Case> => {
    return apiClient.get<Case>(`/api/doctor/cases/${id}`);
  },
};
