import apiClient from './api/client';
import { retryRequest } from './api/retry';

export interface Message {
    id: string;
    text: string;
    sender: 'patient' | 'coordinator';
    timestamp: string;
    senderName?: string;
    senderAvatar?: string;
}

export const messagingService = {
    getMessages: async (caseId: string): Promise<Message[]> => {
        const response = await retryRequest(() =>
            apiClient.get<{ messages: Message[] }>(`/api/patient/cases/${caseId}/messages`)
        );
        return response.data.messages || [];
    },

    sendMessage: async (caseId: string, text: string): Promise<Message> => {
        const response = await apiClient.post<{ message: Message }>(
            `/api/patient/cases/${caseId}/messages`,
            { text }
        );
        return response.data.message;
    },
};
