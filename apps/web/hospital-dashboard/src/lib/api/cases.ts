/**
 * Cases API Service
 */

import { apiClient } from './client';

export interface Case {
  id: string;
  treatmentType?: string;
  status: string;
  stage: string;
  createdAt: string;
  patient: {
    id: string;
    name: string;
    email: string;
  };
}

export interface CasesResponse {
  cases: Case[];
  total: number;
  page: number;
  limit: number;
}

export const casesService = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<CasesResponse> => {
    return apiClient.get<CasesResponse>('/api/hospital/cases', params);
  },

  getById: async (id: string): Promise<Case> => {
    return apiClient.get<Case>(`/api/hospital/cases/${id}`);
  },
};
