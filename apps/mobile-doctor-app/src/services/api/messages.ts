/**
 * Doctor App - Messages API Service
 */

import apiClient from './client';

export interface Message {
  id: string;
  caseId: string;
  senderId: string;
  content: string;
  type: 'TEXT' | 'FILE' | 'VOICE' | 'VIDEO_CALL';
  attachments?: string | null;
  voiceUrl?: string | null;
  voiceDuration?: number | null;
  parentId?: string | null;
  readAt?: string | null;
  createdAt: string;
  updatedAt: string;
  sender: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  case?: {
    id: string;
    treatmentType: string;
    referenceNumber: string;
    status: string;
  };
}

export interface Conversation {
  id: string;
  caseId: string;
  participantId: string;
  participantName: string;
  participantRole: string;
  lastMessage?: Message;
  unreadCount: number;
  case?: {
    id: string;
    treatmentType: string;
    referenceNumber: string;
  };
  updatedAt: string;
}

export interface ConversationsResponse {
  conversations: Conversation[];
}

export interface MessagesResponse {
  messages: Message[];
}

export interface SendMessageRequest {
  caseId: string;
  content: string;
  attachments?: string[];
  voiceUrl?: string;
  voiceDuration?: number;
  parentId?: string;
  type?: 'TEXT' | 'FILE' | 'VOICE';
}

export interface SendMessageResponse {
  message: Message;
}

export const messagesService = {
  /**
   * Get all conversations for the doctor
   */
  getConversations: async (): Promise<ConversationsResponse> => {
    const response = await apiClient.get<ConversationsResponse>('/api/doctor/messages');
    return response.data;
  },

  /**
   * Get messages for a specific conversation (case)
   */
  getMessages: async (caseId: string): Promise<MessagesResponse> => {
    const response = await apiClient.get<MessagesResponse>(`/api/doctor/messages/${caseId}`);
    return response.data;
  },

  /**
   * Send a message
   */
  sendMessage: async (data: SendMessageRequest): Promise<SendMessageResponse> => {
    const response = await apiClient.post<SendMessageResponse>('/api/doctor/messages', data);
    return response.data;
  },

  /**
   * Mark messages as read
   */
  markAsRead: async (caseId: string, messageIds?: string[]): Promise<void> => {
    await apiClient.post(`/api/doctor/messages/${caseId}/read`, { messageIds });
  },

  /**
   * Upload a file attachment
   */
  uploadFile: async (file: FormData): Promise<{ url: string; fileName: string }> => {
    const response = await apiClient.post<{ url: string; fileName: string }>('/api/upload', file, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Upload a voice message
   * Note: Using patient endpoint for now - can be moved to doctor-specific endpoint later
   */
  uploadVoice: async (caseId: string, audioFile: FormData): Promise<{ url: string; duration: number }> => {
    // For now, use the generic upload endpoint and create message separately
    // Or use patient voice endpoint if doctor has access
    const response = await apiClient.post<{ url: string; duration: number }>(
      `/api/patient/messages/voice`,
      audioFile,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return { url: response.data.url || '', duration: response.data.duration || 0 };
  },
};
