/**
 * Patient App - Quotes API Service
 */

import apiClient from './client';

export interface Quote {
  id: string;
  caseId: string;
  hospitalId: string;
  procedureName: string;
  currency: string;
  costMin: number;
  costMax: number;
  status: string;
  inclusions?: string[];
  exclusions?: string[];
  hospitalStayDays?: number;
  totalStayDays?: number;
  roomType?: string;
  notes?: string;
  createdAt: string;
  hospital?: {
    id: string;
    name: string;
    city?: string;
    country?: string;
  };
  case?: {
    id: string;
    treatmentType: string;
  };
}

export interface QuotesResponse {
  quotes: Quote[];
  stats?: {
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
  };
}

export interface QuoteComparisonRequest {
  quoteIds: string[];
}

export interface QuoteComparisonResponse {
  comparison: {
    quotes: Quote[];
    priceRange: {
      min: number;
      max: number;
    };
    averagePrice: number;
  };
}

export interface QuoteRevision {
  id: string;
  versionNumber: number;
  changedBy: string;
  changedByRole: string;
  changeReason: string | null;
  createdAt: string;
  changes: Record<string, { oldValue: any; newValue: any }> | null;
  snapshot: {
    procedureName: string;
    costMin: number;
    costMax: number;
    currency: string;
    hospitalStayDays: number | null;
    totalStayDays: number | null;
    roomType: string | null;
    inclusions: string | null;
    exclusions: string | null;
    notes: string | null;
    costBreakdown: string | null;
    validUntil: string | null;
    termsAndConditions: string | null;
    status: string;
  };
}

export const quotesService = {
  /**
   * Get all quotes for a case
   */
  getByCaseId: async (caseId: string): Promise<QuotesResponse> => {
    const response = await apiClient.get<QuotesResponse>(`/api/patient/cases/${caseId}/quotes`);
    return response.data;
  },

  /**
   * Get quote by ID
   */
  getById: async (id: string): Promise<{ quote: Quote }> => {
    const response = await apiClient.get<{ quote: Quote }>(`/api/patient/quotes/${id}`);
    return response.data;
  },

  /**
   * Accept a quote
   */
  accept: async (id: string, data?: { notes?: string }) => {
    const response = await apiClient.post(`/api/patient/quotes/${id}/accept`, data || {});
    return response.data;
  },

  /**
   * Reject a quote
   */
  reject: async (id: string, data?: { reason?: string }) => {
    const response = await apiClient.post(`/api/patient/quotes/${id}/reject`, data || {});
    return response.data;
  },

  /**
   * Request quote revision
   */
  requestRevision: async (id: string, data: { comments: string }) => {
    const response = await apiClient.post(`/api/patient/quotes/${id}/request-revision`, data);
    return response.data;
  },

  /**
   * Negotiate quote price
   */
  negotiate: async (id: string, data: { proposedPrice: number; comments?: string }) => {
    const response = await apiClient.post(`/api/patient/quotes/${id}/negotiate`, data);
    return response.data;
  },

  /**
   * Select a quote
   */
  select: async (id: string) => {
    const response = await apiClient.post(`/api/patient/quotes/${id}/select`, {});
    return response.data;
  },

  /**
   * Compare quotes
   */
  compare: async (data: QuoteComparisonRequest): Promise<QuoteComparisonResponse> => {
    const response = await apiClient.post<QuoteComparisonResponse>('/api/patient/quotes/compare', data);
    return response.data;
  },

  /**
   * Initiate payment for a quote
   */
  initiatePayment: async (id: string, data: { paymentMethod: string; amount?: number }) => {
    const response = await apiClient.post(`/api/patient/quotes/${id}/initiate-payment`, data);
    return response.data;
  },

  /**
   * Get revision history for a quote
   */
  getRevisionHistory: async (id: string): Promise<{ revisions: QuoteRevision[] }> => {
    const response = await apiClient.get<{ revisions: QuoteRevision[] }>(`/api/patient/quotes/${id}/revisions`);
    return response.data;
  },

  /**
   * Get PDF download URL for quote
   * Returns the URL that can be used with FileSystem.downloadAsync or Linking
   */
  getPDFUrl: (id: string): string => {
    // This will be constructed with the base URL in the component
    return `/api/patient/quotes/${id}/pdf`;
  },
};
