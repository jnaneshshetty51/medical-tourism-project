/**
 * Quotes API Service for Patient Dashboard
 */

import { apiClient } from './client';

export interface Quote {
  id: string;
  status: string;
  costMin?: number;
  costMax?: number;
  currency?: string;
  procedureName?: string;
  packageName?: string;
  hospital?: {
    id: string;
    name: string;
    city?: string;
    logo?: string;
  };
  inclusions?: string[];
  exclusions?: string[];
  costBreakdown?: any;
  highlights?: string[];
  addons?: any[];
  comparisonKey?: string;
  displayOrder?: number;
  createdAt?: string;
}

export interface QuotesCompareResponse {
  quotes: Quote[];
  case: {
    id: string;
    treatmentType?: string;
  };
}

export interface InitiatePaymentRequest {
  amount?: number;
  type?: string;
  label?: string;
  description?: string;
}

export interface InitiatePaymentResponse {
  success: boolean;
  payment: {
    id: string;
    caseId: string;
    amount: number;
    currency: string;
    status: string;
    label?: string;
    type?: string;
  };
  message: string;
}

export const quotesService = {
  compare: async (caseId: string, comparisonKey?: string): Promise<QuotesCompareResponse> => {
    const params: any = { caseId };
    if (comparisonKey) {
      params.comparisonKey = comparisonKey;
    }
    return apiClient.get<QuotesCompareResponse>('/api/patient/quotes/compare', params);
  },

  initiatePayment: async (quoteId: string, data: InitiatePaymentRequest): Promise<InitiatePaymentResponse> => {
    return apiClient.post<InitiatePaymentResponse>(`/api/patient/quotes/${quoteId}/initiate-payment`, data);
  },
};
