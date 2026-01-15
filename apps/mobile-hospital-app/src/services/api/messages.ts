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
    // const response = await apiClient.get<MessagesResponse>(`/api/hospital/cases/${caseId}/messages`);
    // return response.data;

    // Mock Data
    return {
      messages: [
        {
          id: '1',
          content: 'Please ensure the discharge summary includes the post-op complication details.',
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          sender: {
            id: 'admin1',
            name: 'Case Manager',
            email: 'admin@platform.com',
            role: 'ADMIN'
          },
          type: 'CLARIFICATION',
          metadata: {
            subject: 'Missing Complication Details',
            urgency: 'HIGH'
          },
          readBy: ['user1']
        },
        {
          id: '2',
          content: 'Attached the updated summary as requested.',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          sender: {
            id: 'hosp1',
            name: 'Dr. Sarah',
            email: 'sarah@hospital.com',
            role: 'HOSPITAL'
          },
          type: 'DOCUMENT_NOTE',
          metadata: {
            documentId: 'doc_123'
          },
          readBy: ['admin1']
        },
        {
          id: '3',
          content: 'Thank you. The case is now proceeding to settlement review.',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          sender: {
            id: 'admin1',
            name: 'Case Manager',
            email: 'admin@platform.com',
            role: 'ADMIN'
          },
          type: 'GENERAL',
          readBy: []
        }
      ]
    };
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
    // const response = await apiClient.post(`/api/hospital/cases/${caseId}/messages`, data);
    // return response.data;
    console.log(`Sending message to case ${caseId}:`, data);
    return {
      id: Date.now().toString(),
      content: data.content,
      createdAt: new Date().toISOString(),
      sender: {
        id: 'current_user',
        name: 'You',
        email: 'you@hospital.com',
        role: 'HOSPITAL'
      },
      type: data.type || 'GENERAL',
      metadata: data.metadata,
      attachments: data.attachments,
      readBy: []
    };
  },
};
