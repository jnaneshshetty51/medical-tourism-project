/**
 * Payments API Service for Patient Dashboard
 */

import { apiClient } from './client';

export interface Payment {
  id: string;
  caseId: string;
  amount: number;
  currency: string;
  status: string;
  dueDate?: string;
  paymentMethod?: string;
  createdAt: string;
}

export interface PaymentsResponse {
  payments: Payment[];
}

export const paymentsService = {
  getAll: async (): Promise<PaymentsResponse> => {
    return apiClient.get<PaymentsResponse>('/api/patient/payments');
  },

  getById: async (id: string): Promise<Payment> => {
    return apiClient.get<Payment>(`/api/patient/payments/${id}`);
  },
};
