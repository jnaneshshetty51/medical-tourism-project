import apiClient from './api/client';
import { retryRequest } from './api/retry';
import { ApiError, getErrorMessage, ErrorType } from './api/errorHandler';

export interface Payment {
    id: string;
    amount: number | null;
    currency: string;
    description?: string;
    status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'COMPLETED' | 'REFUNDED';
    date?: string;
    createdAt?: string;
    invoiceUrl?: string;
    invoice?: {
        id: string;
        url: string;
    };
    case?: {
        id: string;
        treatmentType: string;
        status: string;
    };
    refunds?: any[];
}

interface PaymentsResponse {
    payments: Payment[];
    stats?: {
        totalPaid: number;
        pendingAmount: number;
        totalDue: number;
        totalPayments: number;
        successfulPayments: number;
    };
}

export const paymentService = {
    /**
     * Get all payments for the authenticated patient
     * Optionally filter by caseId, status, type, or date range
     */
    getPayments: async (filters?: {
        caseId?: string;
        status?: string;
        type?: string;
        startDate?: string;
        endDate?: string;
    }): Promise<Payment[]> => {
        try {
            const response = await retryRequest(() =>
                apiClient.get<PaymentsResponse>('/api/patient/payments', {
                    params: filters,
                })
            );
            return response.data.payments || [];
        } catch (error) {
            console.error('Error fetching payments:', error);
            const apiError = error as ApiError;
            
            if (apiError.type === ErrorType.UNAUTHORIZED || apiError.type === ErrorType.FORBIDDEN) {
                throw apiError;
            }
            
            return [];
        }
    },

    /**
     * Get payment statistics
     */
    getPaymentStats: async (): Promise<PaymentsResponse['stats']> => {
        try {
            const response = await retryRequest(() =>
                apiClient.get<PaymentsResponse>('/api/patient/payments')
            );
            return response.data.stats;
        } catch (error) {
            console.error('Error fetching payment stats:', error);
            const apiError = error as ApiError;
            
            if (apiError.type === ErrorType.UNAUTHORIZED || apiError.type === ErrorType.FORBIDDEN) {
                throw apiError;
            }
            
            return undefined;
        }
    },

    /**
     * Get a single payment by ID
     */
    getPaymentById: async (paymentId: string): Promise<Payment> => {
        try {
            const response = await retryRequest(() =>
                apiClient.get<{ payment: Payment }>(
                    `/api/patient/payments/${paymentId}`
                )
            );
            return response.data.payment;
        } catch (error) {
            console.error('Error fetching payment:', error);
            const apiError = error as ApiError;
            throw new Error(getErrorMessage(apiError));
        }
    },

    /**
     * Create a payment intent (for Stripe/Razorpay)
     * Note: Payment operations are not retried to prevent duplicate charges
     */
    createPaymentIntent: async (
        amount: number,
        currency: string,
        caseId?: string
    ): Promise<{ clientSecret: string; orderId?: string }> => {
        try {
            const response = await apiClient.post('/api/finance/razorpay/order', {
                amount,
                currency,
                caseId,
            });
            return {
                clientSecret: response.data.orderId || '',
                orderId: response.data.orderId,
            };
        } catch (error) {
            console.error('Error creating payment intent:', error);
            const apiError = error as ApiError;
            throw new Error(getErrorMessage(apiError));
        }
    },

    /**
     * Get invoice URL for a payment
     */
    getInvoice: async (paymentId: string): Promise<string> => {
        try {
            const payment = await paymentService.getPaymentById(paymentId);
            return payment.invoiceUrl || payment.invoice?.url || '';
        } catch (error) {
            console.error('Error fetching invoice:', error);
            const apiError = error as ApiError;
            throw new Error(getErrorMessage(apiError));
        }
    },
};
