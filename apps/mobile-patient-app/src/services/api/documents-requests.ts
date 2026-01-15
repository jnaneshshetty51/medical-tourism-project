/**
 * Patient App - Documents Requests API Service
 */

import apiClient from './client';

export interface DocumentRequest {
  id: string;
  documentType: string;
  description: string | null;
  status: string;
  priority: string;
  case: {
    id: string;
    treatmentType: string;
    destinationCity: string | null;
  };
  createdAt: string;
  expiryDate: string | null;
  fulfilledDocument?: {
    id: string;
    name: string;
    url: string;
  } | null;
  requestedByUser?: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
  isRequestedByPatient?: boolean;
}

export interface DocumentsRequestsResponse {
  requests: DocumentRequest[];
}

export const documentsRequestsService = {
  /**
   * Get all document requests for the patient
   */
  getAll: async (params?: {
    status?: string;
    caseId?: string;
  }): Promise<DocumentsRequestsResponse> => {
    const response = await apiClient.get<DocumentsRequestsResponse>('/api/patient/documents/requests', { params });
    return response.data;
  },

  /**
   * Create a new document request
   */
  create: async (data: {
    caseId: string;
    documentType: string;
    description?: string;
    priority?: string;
  }): Promise<{ request: DocumentRequest }> => {
    const response = await apiClient.post<{ request: DocumentRequest }>('/api/patient/documents/requests', data);
    return response.data;
  },
};
