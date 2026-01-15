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

const MOCK_QUOTES: Quote[] = [
  {
    id: '1',
    caseId: 'case-123',
    procedureName: 'Rhinoplasty',
    currency: 'USD',
    costMin: 5000,
    costMax: 7000,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
    case: {
      id: 'case-123',
      treatmentType: 'Rhinoplasty',
      patient: {
        name: 'John Doe',
      },
    },
  },
  {
    id: '2',
    caseId: 'case-124',
    procedureName: 'Hip Replacement',
    currency: 'USD',
    costMin: 12000,
    costMax: 15000,
    status: 'ACCEPTED',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    case: {
      id: 'case-124',
      treatmentType: 'Hip Replacement',
      patient: {
        name: 'Jane Smith',
      },
    },
  },
  {
    id: '3',
    caseId: 'case-125',
    procedureName: 'Dental Implants',
    currency: 'USD',
    costMin: 2000,
    costMax: 3000,
    status: 'REJECTED',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    case: {
      id: 'case-125',
      treatmentType: 'Dental',
      patient: {
        name: 'Bob Johnson',
      },
    },
  },
];

export const quotesService = {
  /**
   * Get all quotes for the hospital
   */
  getAll: async (params?: {
    status?: string;
    caseId?: string;
  }): Promise<QuotesResponse> => {
    try {
      const response = await apiClient.get<QuotesResponse>('/api/hospital/quotes', { params });
      return response.data;
    } catch (error) {
      console.log('Error fetching quotes, using mock data:', error);
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      let filteredQuotes = [...MOCK_QUOTES];

      if (params?.status && params.status !== 'all') {
        filteredQuotes = filteredQuotes.filter(q => q.status === params.status);
      }

      if (params?.caseId && params.caseId !== 'all') {
        filteredQuotes = filteredQuotes.filter(q => q.caseId === params.caseId);
      }

      return {
        quotes: filteredQuotes,
        stats: {
          total: MOCK_QUOTES.length,
          pending: MOCK_QUOTES.filter(q => q.status === 'PENDING').length,
          accepted: MOCK_QUOTES.filter(q => q.status === 'ACCEPTED').length,
          rejected: MOCK_QUOTES.filter(q => q.status === 'REJECTED').length,
        }
      };
    }
  },

  /**
   * Get quote by ID
   */
  getById: async (id: string) => {
    try {
      const response = await apiClient.get(`/api/hospital/quotes/${id}`);
      return response.data;
    } catch (error) {
      console.log('Error fetching quote by id, using mock data:', error);
      const quote = MOCK_QUOTES.find(q => q.id === id);
      if (!quote) throw new Error('Quote not found');
      return quote;
    }
  },

  /**
   * Create a new quote
   */
  create: async (caseId: string, data: any) => {
    try {
      const response = await apiClient.post(`/api/hospital/cases/${caseId}/quotes`, data);
      return response.data;
    } catch (error) {
      console.log('Error creating quote, using mock data:', error);
      const newQuote: Quote = {
        id: Math.random().toString(36).substr(2, 9),
        caseId,
        procedureName: data.procedureName || 'New Procedure',
        currency: data.currency || 'USD',
        costMin: data.costMin || 0,
        costMax: data.costMax || 0,
        status: 'PENDING_PLATFORM_APPROVAL',
        createdAt: new Date().toISOString(),
        case: {
          id: caseId,
          treatmentType: 'Unknown',
          patient: {
            name: 'Unknown Patient',
          },
        },
        variables: data.variables,
        costBreakdown: data.costBreakdown ? (typeof data.costBreakdown === 'string' ? JSON.parse(data.costBreakdown) : data.costBreakdown) : undefined,
      };
      MOCK_QUOTES.unshift(newQuote);
      return newQuote;
    }
  },

  /**
   * Update quote
   */
  update: async (id: string, data: any) => {
    try {
      const response = await apiClient.put(`/api/hospital/quotes/${id}`, data);
      return response.data;
    } catch (error) {
      console.log('Error updating quote, using mock data:', error);
      const index = MOCK_QUOTES.findIndex(q => q.id === id);
      if (index !== -1) {
        MOCK_QUOTES[index] = { ...MOCK_QUOTES[index], ...data };
        return MOCK_QUOTES[index];
      }
      throw error;
    }
  },

  /**
   * Send quote to patient (update status to SUBMITTED)
   */
  sendToPatient: async (id: string) => {
    try {
      const response = await apiClient.put(`/api/hospital/quotes/${id}`, {
        status: 'SUBMITTED',
      });
      return response.data;
    } catch (error) {
      console.log('Error sending quote, using mock data:', error);
      return quotesService.update(id, { status: 'PENDING' }); // Map SUBMITTED to PENDING for UI consistency if needed, or update status logic
    }
  },

  /**
   * Get quote revision history
   */
  getRevisionHistory: async (quoteId: string, caseId?: string) => {
    try {
      // Try hospital-specific endpoint first, fallback to patient endpoint
      try {
        const response = await apiClient.get(`/api/hospital/quotes/${quoteId}/revisions`);
        return response.data;
      } catch (hospitalError) {
        // Fallback to patient endpoint (hospitals should have access to their quotes)
        const response = await apiClient.get(`/api/patient/quotes/${quoteId}/revisions`);
        // Transform patient format to expected format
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
    } catch (error) {
      console.log('Error fetching revision history, using mock data:', error);
      // Return comprehensive mock revision history
      return {
        history: [
          {
            id: 'h1',
            action: 'QUOTE_CREATED',
            details: `Quote created with initial estimate of ${MOCK_QUOTES.find(q => q.id === quoteId)?.costMin || 0}-${MOCK_QUOTES.find(q => q.id === quoteId)?.costMax || 0} ${MOCK_QUOTES.find(q => q.id === quoteId)?.currency || 'USD'}`,
            createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            performedBy: 'Dr. Sarah Smith',
            changes: {
              costMin: MOCK_QUOTES.find(q => q.id === quoteId)?.costMin || 0,
              costMax: MOCK_QUOTES.find(q => q.id === quoteId)?.costMax || 0,
            }
          },
          {
            id: 'h2',
            action: 'QUOTE_REVISED',
            details: 'Quote revised - cost breakdown updated',
            createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            performedBy: 'Dr. Sarah Smith',
            changes: {
              costMin: (MOCK_QUOTES.find(q => q.id === quoteId)?.costMin || 0) - 500,
              costMax: (MOCK_QUOTES.find(q => q.id === quoteId)?.costMax || 0) - 500,
            }
          },
          {
            id: 'h3',
            action: 'QUOTE_SUBMITTED',
            details: 'Quote submitted to patient for review',
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            performedBy: 'Hospital Admin',
            changes: {
              status: 'SUBMITTED'
            }
          },
          {
            id: 'h4',
            action: 'QUOTE_REVISION_REQUESTED',
            details: 'Patient requested revision - cost concerns',
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            performedBy: 'Patient',
            changes: {
              status: 'REVISION_REQUESTED'
            }
          },
          {
            id: 'h5',
            action: 'QUOTE_REVISED',
            details: 'Quote revised based on patient feedback - reduced costs',
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            performedBy: 'Dr. Sarah Smith',
            changes: {
              costMin: (MOCK_QUOTES.find(q => q.id === quoteId)?.costMin || 0) - 1000,
              costMax: (MOCK_QUOTES.find(q => q.id === quoteId)?.costMax || 0) - 1000,
            }
          },
        ]
      };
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
      console.log('Error exporting PDF from API, will generate client-side:', error);
      // For mock/fallback, we'll generate a simple text representation
      // In production, this should call a backend PDF generation service
      throw error;
    }
  },
};
