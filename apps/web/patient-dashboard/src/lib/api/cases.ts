/**
 * Cases API Service for Patient Dashboard
 */

import { apiClient } from './client';

export interface Case {
  id: string;
  treatmentType?: string;
  status: string;
  stage: string;
  createdAt: string;
  updatedAt: string;
  quotes?: Quote[];
  payments?: Payment[];
  hospitalAssignments?: HospitalAssignment[];
}

export interface Quote {
  id: string;
  status: string;
  costMin?: number;
  costMax?: number;
  hospital?: {
    name: string;
  };
}

export interface Payment {
  id: string;
  status: string;
  amount: number;
  currency: string;
}

export interface HospitalAssignment {
  hospital?: {
    name: string;
  };
}

export interface CasesResponse {
  cases: Case[];
  stats: {
    totalCases: number;
    activeCases: number;
    quotesReceived: number;
    pendingPayments: number;
  };
}

export const casesService = {
  getAll: async (): Promise<CasesResponse> => {
    return apiClient.get<CasesResponse>('/api/patient/cases');
  },

  getById: async (id: string): Promise<Case> => {
    return apiClient.get<Case>(`/api/patient/cases/${id}`);
  },
};
