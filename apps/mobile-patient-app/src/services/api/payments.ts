/**
 * Patient App - Payments API Service
 */

import apiClient from './client';

export interface Payment {
  id: string;
  caseId: string;
  quoteId?: string;
  amount: number;
  currency: string;
  status: string;
  type: string;
  paymentMethod?: string;
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
  label?: string;
  description?: string;
  dueDate?: string;
  receiptNumber?: string;
  receiptUrl?: string;
  invoiceNumber?: string;
  invoiceUrl?: string;
  case?: {
    id: string;
    treatmentType: string;
    status: string;
  };
  invoice?: {
    id: string;
    invoiceNumber: string;
    url: string;
  };
}

export interface PaymentsResponse {
  payments: Payment[];
  summary: {
    totalPaid: number;
    pendingAmount: number;
    refundedAmount: number;
    currency: string;
  };
}

export interface PaymentInitiationResponse {
  orderId: string;
  amount: number;
  currency: string;
  key: string;
  name: string;
  email: string;
  contact: string;
  signature: string;
  paymentId: string;
}

export interface PaymentVerificationResponse {
  success: boolean;
  payment: Payment;
  invoice?: {
    id: string;
    invoiceNumber: string;
    url: string;
  };
  message?: string;
}

export const paymentsService = {
  /**
   * Get all payments
   */
  getAll: async (params?: {
    status?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<PaymentsResponse> => {
    const response = await apiClient.get<PaymentsResponse>('/api/patient/payments', { params });
    return response.data;
  },

  /**
   * Get payment by ID
   */
  getById: async (id: string): Promise<{ payment: Payment }> => {
    const response = await apiClient.get<{ payment: Payment }>(`/api/patient/payments/${id}`);
    return response.data;
  },

  /**
   * Initiate payment with Razorpay
   */
  initiatePayment: async (
    paymentId: string,
    data: { method: string; partialAmount?: number }
  ): Promise<PaymentInitiationResponse> => {
    const response = await apiClient.post<PaymentInitiationResponse>(
      '/api/patient/payments/initiate',
      {
        paymentId,
        method: data.method,
        partialAmount: data.partialAmount,
      }
    );
    return response.data;
  },

  /**
   * Verify payment after Razorpay processing
   */
  verifyPayment: async (data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    paymentId: string;
  }): Promise<PaymentVerificationResponse> => {
    const response = await apiClient.post<PaymentVerificationResponse>(
      '/api/patient/payments/verify',
      data
    );
    return response.data;
  },

  /**
   * Get invoice URL for a payment
   */
  getInvoiceUrl: (paymentId: string): string => {
    const baseUrl = apiClient.defaults.baseURL || '';
    return `${baseUrl}/api/patient/payments/${paymentId}/invoice`;
  },
};
