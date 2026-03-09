/**
 * Hospital App - Documents Requests API Service
 */

import apiClient from './client';

export interface DocumentRequest {
  id: string;
  documentType: string;
  description: string | null;
  status: string;
  priority: string;
  expiryDate: string | null;
  autoReminderEnabled: boolean;
  reminderFrequency: number;
  isExpiring?: boolean;
  isOverdue?: boolean;
  createdAt: string;
  updatedAt: string;
  case: {
    id: string;
    treatmentType: string;
    patient: {
      id: string;
      name: string;
      email: string;
      phone: string | null;
    };
  };
  fulfilledDocument?: {
    id: string;
    name: string;
    url: string;
  } | null;
}

export interface DocumentsRequestsResponse {
  requests: DocumentRequest[];
  summary?: {
    total: number;
    pending: number;
    completed: number;
    overdue: number;
  };
}

export interface CreateDocumentRequestData {
  caseId: string;
  documentType: string;
  description?: string;
  priority?: 'LOW' | 'NORMAL' | 'MEDIUM' | 'HIGH' | 'URGENT';
  expiryDate?: string;
  autoReminderEnabled?: boolean;
  reminderFrequency?: number;
}

export interface DocumentRequestReminder {
  id: string;
  requestId: string;
  reminderDate: string;
  sentAt: string | null;
  status: 'PENDING' | 'SENT' | 'CANCELLED';
}

export const documentsRequestsService = {
  /**
   * Get all document requests
   */
  getAll: async (params?: {
    status?: string;
    priority?: string;
    caseId?: string;
  }): Promise<DocumentsRequestsResponse> => {
    const response = await apiClient.get<{ requests: DocumentRequest[] }>(
      '/api/hospital/documents/requests',
      { params }
    );
    const requests = response.data.requests;

    const summary = {
      total: requests.length,
      pending: requests.filter((r) => r.status === 'PENDING').length,
      completed: requests.filter((r) => r.status === 'COMPLETED').length,
      overdue: requests.filter((r) => r.isOverdue || r.status === 'OVERDUE').length,
    };

    return { requests, summary };
  },

  /**
   * Get document request by ID
   */
  getById: async (id: string): Promise<{ request: DocumentRequest }> => {
    // For now, get from list and filter - backend endpoint may need to be added
    const allRequests = await documentsRequestsService.getAll();
    const request = allRequests.requests.find((r) => r.id === id);
    if (!request) {
      throw new Error('Request not found');
    }
    return { request };
  },

  /**
   * Create document request
   */
  create: async (data: CreateDocumentRequestData): Promise<{ request: DocumentRequest }> => {
    const response = await apiClient.post<{ request: DocumentRequest }>('/api/hospital/documents/requests', {
      single: true,
      ...data,
    });
    return response.data;
  },

  /**
   * Update document request status
   */
  updateStatus: async (id: string, status: string): Promise<{ request: DocumentRequest }> => {
    const response = await apiClient.put<{ request: DocumentRequest }>(
      `/api/hospital/documents/requests/${id}`,
      { status }
    );
    return response.data;
  },

  /**
   * Create reminder for document request
   */
  createReminder: async (requestId: string, reminderDate: string): Promise<{ reminder: DocumentRequestReminder }> => {
    // Backend endpoint may need to be added - for now return mock data
    const reminder: DocumentRequestReminder = {
      id: `reminder-${Date.now()}`,
      requestId,
      reminderDate,
      sentAt: null,
      status: 'PENDING',
    };
    return { reminder };
  },

  /**
   * Get reminders for document request
   */
  getReminders: async (requestId: string): Promise<{ reminders: DocumentRequestReminder[] }> => {
    // Backend endpoint may need to be added - for now return empty array
    return { reminders: [] };
  },

  /**
   * Cancel reminder
   */
  cancelReminder: async (requestId: string, reminderId: string): Promise<void> => {
    // Backend endpoint may need to be added
    return;
  },
};
