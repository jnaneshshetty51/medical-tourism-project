/**
 * Cases API Service
 */

import { apiClient } from './client';

export interface Case {
  id: string;
  patientId: string;
  hospitalId?: string;
  doctorId?: string;
  status: string;
  stage: string;
  treatmentType?: string;
  createdAt: string;
  updatedAt: string;
  patient?: {
    id: string;
    name: string;
    email: string;
  };
  hospital?: {
    id: string;
    name: string;
  };
}

export interface CaseFilters {
  status?: string;
  stage?: string;
  patientId?: string;
  hospitalId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface CasesResponse {
  cases: Case[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface MergeCasesRequest {
  sourceCaseIds: string[];
  targetCaseId: string;
  reason: string;
}

export interface BulkActionRequest {
  caseIds: string[];
  action: 'assign' | 'status' | 'lock' | 'unlock' | 'pause' | 'resume' | 'cancel';
  reason?: string;
  data?: any;
}

export interface MergeCasesResponse {
  success: boolean;
  message: string;
}

export interface BulkActionResponse {
  success: boolean;
  message: string;
  count: number;
}

export const casesService = {
  getAll: async (filters?: CaseFilters): Promise<CasesResponse> => {
    return apiClient.get<CasesResponse>('/api/admin/cases', filters);
  },

  getById: async (id: string): Promise<Case> => {
    return apiClient.get<Case>(`/api/admin/cases/${id}`);
  },

  update: async (id: string, data: Partial<Case>): Promise<Case> => {
    return apiClient.patch<Case>(`/api/admin/cases/${id}`, data);
  },

  create: async (data: Partial<Case>): Promise<Case> => {
    return apiClient.post<Case>('/api/admin/cases', data);
  },

  merge: async (data: MergeCasesRequest): Promise<MergeCasesResponse> => {
    return apiClient.post<MergeCasesResponse>('/api/admin/cases/merge', data);
  },

  bulkAction: async (data: BulkActionRequest): Promise<BulkActionResponse> => {
    return apiClient.post<BulkActionResponse>('/api/admin/cases/bulk-action', data);
  },
};
