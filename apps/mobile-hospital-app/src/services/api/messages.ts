/**
 * Hospital App - Messages API Service
 */

import apiClient from './client';

export interface Message {
  id: string;
  content: string;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  type: 'GENERAL' | 'CLARIFICATION' | 'DOCUMENT_NOTE';
  metadata?: {
    subject?: string;
    documentId?: string;
    urgency?: 'LOW' | 'MEDIUM' | 'HIGH';
  };
  attachments?: any[];
  readBy?: string[];
}

export interface MessagesResponse {
  messages: Message[];
}

export const messagesService = {
  /**
   * Get messages for a case
   */
  getByCaseId: async (caseId: string): Promise<MessagesResponse> => {
    const response = await apiClient.get<MessagesResponse>(`/api/hospital/cases/${caseId}/messages`);
    return response.data;
  },

  /**
   * Send a message
   */
  send: async (caseId: string, data: {
    content: string;
    attachments?: any[];
    type?: 'GENERAL' | 'CLARIFICATION' | 'DOCUMENT_NOTE';
    metadata?: any;
  }) => {
    const response = await apiClient.post(`/api/hospital/cases/${caseId}/messages`, data);
    return response.data;
  },
};
