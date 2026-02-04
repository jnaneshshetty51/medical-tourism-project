export interface Quote {
    id: string;
    price: string;
    inclusions: string[];
    status: 'Pending' | 'Accepted' | 'Rejected';
    hospitalName: string;
}

export const quoteService = {
    getQuotes: async (caseId: string): Promise<Quote[]> => {
        return [
            { id: 'q1', price: '$5,000', inclusions: ['Surgery', '3-day stay', 'Post-op consultation'], status: 'Pending', hospitalName: 'City Hospital' },
            { id: 'q2', price: '$4,800', inclusions: ['Surgery', '2-day stay', 'Physiotherapy'], status: 'Pending', hospitalName: 'Grand Clinic' },
        ];
    },

    acceptQuote: async (quoteId: string): Promise<void> => {
        // Implement API call
    },

    rejectQuote: async (quoteId: string): Promise<void> => {
        // Implement API call
    },
};
