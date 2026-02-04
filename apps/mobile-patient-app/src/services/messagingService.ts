export interface Message {
    id: string;
    text: string;
    sender: 'patient' | 'coordinator';
    timestamp: string;
}

export const messagingService = {
    getMessages: async (caseId: string): Promise<Message[]> => {
        // Mock
        return [
            { id: '1', text: 'Hello, your case has been received.', sender: 'coordinator', timestamp: new Date(Date.now() - 86400000).toISOString() },
            { id: '2', text: 'Thank you. When can I expect a quote?', sender: 'patient', timestamp: new Date(Date.now() - 80000000).toISOString() },
        ];
    },

    sendMessage: async (caseId: string, text: string): Promise<Message> => {
        // Mock
        return {
            id: Math.random().toString(),
            text,
            sender: 'patient',
            timestamp: new Date().toISOString(),
        };
    },
};
