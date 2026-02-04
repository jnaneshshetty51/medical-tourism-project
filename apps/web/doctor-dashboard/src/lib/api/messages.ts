/**
 * Messages API Service for Doctor Dashboard
 */

import { apiClient } from './client';

export interface Message {
  id: string;
  from: string;
  subject: string;
  preview: string;
  timestamp: string;
  unread: boolean;
  caseId?: string;
}

export interface MessagesResponse {
  messages: Message[];
}

export interface SendMessageRequest {
  caseId: string;
  content: string;
}

export const messagesService = {
  getAll: async (caseId?: string): Promise<MessagesResponse> => {
    const params = caseId ? { caseId } : undefined;
    return apiClient.get<MessagesResponse>('/api/doctor/messages', params);
  },

  send: async (data: SendMessageRequest): Promise<Message> => {
    return apiClient.post<Message>('/api/doctor/messages', data);
  },
};
