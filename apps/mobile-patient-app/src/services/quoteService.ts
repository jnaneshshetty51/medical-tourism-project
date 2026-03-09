import apiClient from './api/client';
import { retryRequest } from './api/retry';

export interface Quote {
    id: string;
    price: string;
    amount?: number;
    currency?: string;
    inclusions: string[];
    status: 'Pending' | 'Accepted' | 'Rejected' | 'PENDING' | 'ACCEPTED' | 'REJECTED';
    hospitalName: string;
    hospitalId?: string;
    hospitalCity?: string;
    validUntil?: string;
    notes?: string;
}

export const quoteService = {
    getQuotes: async (caseId: string): Promise<Quote[]> => {
        const response = await retryRequest(() =>
            apiClient.get<{ quotes: Quote[] }>(`/api/patient/quotes`, {
                params: { caseId },
            })
        );
        return response.data.quotes || [];
    },

    acceptQuote: async (quoteId: string): Promise<void> => {
        await apiClient.patch(`/api/patient/quotes/${quoteId}/accept`);
    },

    rejectQuote: async (quoteId: string): Promise<void> => {
        await apiClient.patch(`/api/patient/quotes/${quoteId}/reject`);
    },
};
