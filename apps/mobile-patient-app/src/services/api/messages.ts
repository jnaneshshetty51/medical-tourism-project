/**
 * Patient App - Messages API Service
 */

import apiClient from './client';

export interface Message {
  id: string;
  content: string;
  createdAt: string;
  read: boolean;
  sender: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  attachments?: Array<{
    id: string;
    name: string;
    url: string;
    type: string;
  }>;
}

export interface Conversation {
  id: string;
  caseId: string;
  lastMessage?: Message;
  unreadCount: number;
  participants: Array<{
    id: string;
    name: string;
    role: string;
  }>;
  case?: {
    id: string;
    treatmentType: string;
  };
}

export interface MessagesResponse {
  messages: Message[];
}

export interface ConversationsResponse {
  conversations: Conversation[];
}

export const messagesService = {
  /**
   * Get all conversations
   */
  getConversations: async (): Promise<ConversationsResponse> => {
    const response = await apiClient.get<ConversationsResponse>('/api/patient/messages');
    return response.data;
  },

  /**
   * Get messages for a case
   */
  getByCaseId: async (caseId: string): Promise<MessagesResponse> => {
    const response = await apiClient.get<MessagesResponse>(`/api/patient/cases/${caseId}/messages`);
    return response.data;
  },

  /**
   * Get messages for a conversation
   */
  getByConversationId: async (conversationId: string): Promise<MessagesResponse> => {
    const response = await apiClient.get<MessagesResponse>(`/api/patient/messages/${conversationId}`);
    return response.data;
  },

  /**
   * Send a message
   */
  send: async (caseId: string, data: {
    content: string;
    attachments?: any[];
  }) => {
    const response = await apiClient.post(`/api/patient/cases/${caseId}/messages`, data);
    return response.data;
  },

  /**
   * Search messages
   */
  search: async (query: string): Promise<MessagesResponse> => {
    const response = await apiClient.get<MessagesResponse>('/api/patient/messages/search', {
      params: { q: query },
    });
    return response.data;
  },
};
