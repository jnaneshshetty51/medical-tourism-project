/**
 * Hospital App - Quotes API Service
 */

import apiClient from './client';

export interface Quote {
  id: string;
  caseId: string;
  procedureName: string;
  currency: string;
  costMin: number;
  costMax: number;
  status: string;
  createdAt: string;
  case: {
    id: string;
    treatmentType: string;
    patient: {
      name: string;
    };
  };
  variables?: string;
  costBreakdown?: {
    procedure: number;
    hospitalStay: number;
    medications: number;
    consultations: number;
    diagnostics: number;
    doctorFee: number;
    icuCost: number;
    other: number;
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

export const quotesService = {
  /**
   * Get all quotes for the hospital
   */
  getAll: async (params?: {
    status?: string;
    caseId?: string;
  }): Promise<QuotesResponse> => {
    const response = await apiClient.get<QuotesResponse>('/api/hospital/quotes', { params });
    return response.data;
  },

  /**
   * Get quote by ID
   */
  getById: async (id: string) => {
    const response = await apiClient.get(`/api/hospital/quotes/${id}`);
    return response.data;
  },

  /**
   * Create a new quote
   */
  create: async (caseId: string, data: any) => {
    const response = await apiClient.post(`/api/hospital/cases/${caseId}/quotes`, data);
    return response.data;
  },

  /**
   * Update quote
   */
  update: async (id: string, data: any) => {
    const response = await apiClient.put(`/api/hospital/quotes/${id}`, data);
    return response.data;
  },

  /**
   * Send quote to patient (update status to SUBMITTED)
   */
  sendToPatient: async (id: string) => {
    const response = await apiClient.put(`/api/hospital/quotes/${id}`, { status: 'SUBMITTED' });
    return response.data;
  },

  /**
   * Get quote revision history
   */
  getRevisionHistory: async (quoteId: string, caseId?: string) => {
    try {
      const response = await apiClient.get(`/api/hospital/quotes/${quoteId}/revisions`);
      return response.data;
    } catch (hospitalError) {
      // Fallback to patient endpoint
      const response = await apiClient.get(`/api/patient/quotes/${quoteId}/revisions`);
      if (response.data.revisions) {
        return {
          history: response.data.revisions.map((rev: any) => ({
            id: rev.id,
            action: rev.changeReason ? 'QUOTE_REVISED' : 'QUOTE_UPDATED',
            details: rev.changeReason || 'Quote updated',
            createdAt: rev.createdAt,
            performedBy: rev.changedByRole || 'HOSPITAL',
            changes: rev.changes || {},
          })),
        };
      }
      return response.data;
    }
  },

  /**
   * Export quote as PDF
   */
  exportPDF: async (id: string): Promise<string> => {
    try {
      const response = await apiClient.get(`/api/hospital/quotes/${id}/export/pdf`, {
        responseType: 'blob',
      });
      
      // Convert blob to base64 for React Native
      if (response.data instanceof Blob) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64data = reader.result as string;
            // Remove data URI prefix if present
            const base64 = base64data.includes(',') ? base64data.split(',')[1] : base64data;
            resolve(base64);
          };
          reader.onerror = reject;
          reader.readAsDataURL(response.data);
        });
      }
      
      // If already base64 string
      return typeof response.data === 'string' ? response.data : '';
    } catch (error) {
      console.error('Error exporting PDF from API, will generate client-side:', error);
      // For mock/fallback, we'll generate a simple text representation
      // In production, this should call a backend PDF generation service
      throw error;
    }
  },
};
