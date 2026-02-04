/**
 * Messages API Service for Patient Dashboard
 */

import { apiClient } from './client';

export interface Message {
  id: string;
  from: string;
  fromType: string;
  subject: string;
  preview: string;
  timestamp: string;
  unread: boolean;
}

export interface MessagesResponse {
  messages: Message[];
}

export interface SendMessageRequest {
  caseId: string;
  content: string;
  type?: 'TEXT' | 'VOICE' | 'FILE';
}

export const messagesService = {
  getAll: async (caseId?: string): Promise<MessagesResponse> => {
    const params = caseId ? { caseId } : undefined;
    return apiClient.get<MessagesResponse>('/api/patient/messages', params);
  },

  getById: async (id: string): Promise<Message> => {
    return apiClient.get<Message>(`/api/patient/messages/${id}`);
  },

  send: async (data: SendMessageRequest): Promise<Message> => {
    return apiClient.post<Message>('/api/patient/messages', data);
  },
};
