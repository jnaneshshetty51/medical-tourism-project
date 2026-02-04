/**
 * Documents API Service for Patient Dashboard
 */

import { apiClient } from './client';

export interface DocumentRequest {
  id: string;
  caseId: string;
  documentType: string;
  status: string;
  requestedAt: string;
  dueDate?: string;
  description?: string;
}

export interface DocumentsResponse {
  documentRequests: DocumentRequest[];
}

export interface UploadDocumentRequest {
  caseId: string;
  category: string;
  file: File;
}

export interface UploadDocumentResponse {
  document: {
    id: string;
    name: string;
    url: string;
    type: string;
    size: number;
    category: string;
  };
}

export const documentsService = {
  getAll: async (): Promise<DocumentsResponse> => {
    return apiClient.get<DocumentsResponse>('/api/patient/documents-requests');
  },

  getById: async (id: string): Promise<DocumentRequest> => {
    return apiClient.get<DocumentRequest>(`/api/patient/documents-requests/${id}`);
  },

  upload: async (data: UploadDocumentRequest): Promise<UploadDocumentResponse> => {
    const formData = new FormData();
    formData.append('file', data.file);
    formData.append('caseId', data.caseId);
    formData.append('category', data.category);

    const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const token = apiClient.getToken();

    const response = await fetch(`${API_BASE_URL}/api/patient/documents/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: `HTTP ${response.status}: ${response.statusText}`,
      }));
      throw new Error(error.error || error.message || 'Upload failed');
    }

    return response.json();
  },
};
