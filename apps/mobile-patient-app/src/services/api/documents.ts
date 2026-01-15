/**
 * Patient App - Documents API Service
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
  uploadedBy?: {
    id: string;
    name: string;
    role: string;
  };
}

export interface DocumentsResponse {
  documents: Document[];
}

export const documentsService = {
  /**
   * Get documents for a case
   */
  getByCaseId: async (caseId: string): Promise<DocumentsResponse> => {
    const response = await apiClient.get<DocumentsResponse>(`/api/patient/cases/${caseId}/documents`);
    return response.data;
  },

  /**
   * Upload a document
   */
  upload: async (caseId: string, file: FormData) => {
    const response = await apiClient.post(`/api/patient/cases/${caseId}/documents`, file, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
