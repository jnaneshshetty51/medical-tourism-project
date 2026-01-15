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
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<{ requests: DocumentRequest[] }>('/api/hospital/documents/requests', { params });
    // const requests = response.data.requests;

    // Mock Data for development
    const requests: DocumentRequest[] = [
      {
        id: 'dr1',
        documentType: 'PASSPORT_COPY',
        description: 'Need a clear copy of the patient passport for visa processing.',
        status: 'PENDING',
        priority: 'HIGH',
        expiryDate: '2024-06-30',
        autoReminderEnabled: true,
        reminderFrequency: 2,
        createdAt: '2023-11-20T10:00:00Z',
        updatedAt: '2023-11-20T10:00:00Z',
        case: {
          id: 'c1',
          treatmentType: 'Heart Bypass Surgery',
          patient: {
            id: 'p1',
            name: 'John Doe',
            email: 'john.doe@example.com',
            phone: '+1 234 567 8901',
          },
        },
        fulfilledDocument: null,
      },
      {
        id: 'dr2',
        documentType: 'MEDICAL_RECORDS',
        description: 'Previous cardiology reports and ECG results.',
        status: 'COMPLETED',
        priority: 'NORMAL',
        expiryDate: null,
        autoReminderEnabled: false,
        reminderFrequency: 0,
        createdAt: '2023-11-15T09:00:00Z',
        updatedAt: '2023-11-18T14:30:00Z',
        case: {
          id: 'c1',
          treatmentType: 'Heart Bypass Surgery',
          patient: {
            id: 'p1',
            name: 'John Doe',
            email: 'john.doe@example.com',
            phone: '+1 234 567 8901',
          },
        },
        fulfilledDocument: {
          id: 'doc2',
          name: 'ecg_report.pdf',
          url: 'https://example.com/docs/ecg_report.pdf',
        },
      },
      {
        id: 'dr3',
        documentType: 'VISA_DOCUMENT',
        description: 'Patient visa for medical travel.',
        status: 'OVERDUE',
        priority: 'URGENT',
        expiryDate: '2023-11-15',
        autoReminderEnabled: true,
        reminderFrequency: 1,
        isOverdue: true,
        createdAt: '2023-11-01T10:00:00Z',
        updatedAt: '2023-11-01T10:00:00Z',
        case: {
          id: 'c2',
          treatmentType: 'Knee Replacement',
          patient: {
            id: 'p2',
            name: 'Jane Smith',
            email: 'jane.smith@example.com',
            phone: '+1 234 567 8902',
          },
        },
        fulfilledDocument: null,
      },
    ];

    // Calculate summary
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
    // For now, return the request - backend endpoint may need to be added
    const { request } = await documentsRequestsService.getById(id);
    return { request: { ...request, status } };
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
