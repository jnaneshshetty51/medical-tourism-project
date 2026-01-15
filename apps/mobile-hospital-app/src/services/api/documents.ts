/**
 * Hospital App - Documents API Service
 */

import apiClient from './client';

export interface Document {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  category: string;
  createdAt: string;
  visibleToPatient: boolean;
}

export interface DocumentsResponse {
  documents: Document[];
}

export interface DocumentRequest {
  id: string;
  caseId: string;
  category: string;
  description: string;
  status: 'PENDING' | 'FULFILLED' | 'CANCELLED';
  requestedAt: string;
  fulfilledAt?: string;
  documentId?: string;
}

export const documentsService = {
  /**
   * Get documents for a case
   */
  getByCaseId: async (caseId: string): Promise<DocumentsResponse> => {
    const response = await apiClient.get<DocumentsResponse>(`/api/hospital/cases/${caseId}/documents`);
    return response.data;
  },

  /**
   * Upload a document
   */
  upload: async (caseId: string, data: {
    name: string;
    url: string;
    type: string;
    size: number;
    category: string;
    visibleToPatient?: boolean;
    notes?: string;
  }) => {
    const response = await apiClient.post(`/api/hospital/cases/${caseId}/documents`, data);
    return response.data;
  },

  /**
   * Request a document from patient
   */
  requestDocument: async (caseId: string, data: {
    category: string;
    description: string;
    dueDate?: string;
  }): Promise<{ request: DocumentRequest }> => {
    const response = await apiClient.post(`/api/hospital/cases/${caseId}/documents/request`, data);
    return response.data;
  },

  /**
   * Get document requests for a case
   */
  getRequests: async (caseId: string): Promise<{ requests: DocumentRequest[] }> => {
    const response = await apiClient.get(`/api/hospital/cases/${caseId}/documents/requests`);
    return response.data;
  },

  /**
   * Cancel a document request
   */
  cancelRequest: async (caseId: string, requestId: string): Promise<void> => {
    await apiClient.delete(`/api/hospital/cases/${caseId}/documents/requests/${requestId}`);
  },
};
