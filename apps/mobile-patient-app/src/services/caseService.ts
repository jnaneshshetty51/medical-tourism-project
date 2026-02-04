import apiClient from './api/client';
import { retryRequest } from './api/retry';
import { ApiError, getErrorMessage, ErrorType } from './api/errorHandler';

export interface Case {
    id: string;
    treatmentType: string;
    description?: string;
    status: string;
    coordinatorName?: string;
    createdAt: string;
    referenceNumber?: string;
    destinationCity?: string;
    medicalInfo?: string;
    patientId?: string;
    // Additional fields from backend
    quotes?: any[];
    payments?: any[];
    notes?: any[];
    files?: any[];
    history?: any[];
}

interface CasesResponse {
    cases: Case[];
    stats?: {
        totalCases: number;
        activeCases: number;
        quotesReceived: number;
        pendingPayments: number;
    };
}

export const caseService = {
    /**
     * Get all cases for the authenticated patient
     * Returns empty array on error to prevent UI crashes
     */
    getCases: async (): Promise<Case[]> => {
        try {
            const response = await retryRequest(() =>
                apiClient.get<CasesResponse>('/api/patient/cases')
            );
            return response.data.cases || [];
        } catch (error) {
            console.error('Error fetching cases:', error);
            const apiError = error as ApiError;
            
            // For list endpoints, return empty array to prevent UI crashes
            // The UI should handle empty states gracefully
            if (apiError.type === ErrorType.UNAUTHORIZED || apiError.type === ErrorType.FORBIDDEN) {
                // Re-throw auth errors so app can handle logout
                throw apiError;
            }
            
            return [];
        }
    },

    /**
     * Get a single case by ID
     */
    getCaseById: async (id: string): Promise<Case> => {
        try {
            const response = await retryRequest(() =>
                apiClient.get<{ case: Case }>(`/api/patient/cases/${id}`)
            );
            return response.data.case;
        } catch (error) {
            console.error('Error fetching case:', error);
            const apiError = error as ApiError;
            throw new Error(getErrorMessage(apiError));
        }
    },

    /**
     * Create a new case
     */
    createCase: async (data: {
        treatmentType: string;
        destinationCity?: string;
        medicalInfo?: string;
        additionalNotes?: string;
    }): Promise<Case> => {
        try {
            // Don't retry POST requests by default (idempotency concerns)
            const response = await apiClient.post<{ case: Case }>('/api/patient/cases', data);
            return response.data.case;
        } catch (error) {
            console.error('Error creating case:', error);
            const apiError = error as ApiError;
            throw new Error(getErrorMessage(apiError));
        }
    },
};
