/**
 * Quotes API Service
 */

import { apiClient } from './client';

export interface Quote {
  id: string;
  caseId: string;
  status: string;
  costMin?: number;
  costMax?: number;
  currency?: string;
  case: {
    id: string;
    treatmentType?: string;
    patient: {
      name: string;
      email: string;
    };
  };
}

export interface QuotesResponse {
  quotes: Quote[];
  total: number;
  page: number;
  limit: number;
}

export const quotesService = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    caseId?: string;
  }): Promise<QuotesResponse> => {
    return apiClient.get<QuotesResponse>('/api/hospital/quotes', params);
  },

  getById: async (id: string): Promise<Quote> => {
    return apiClient.get<Quote>(`/api/hospital/quotes/${id}`);
  },
};
