/**
 * Finance API Service for Super Admin Dashboard
 */

import { apiClient } from './client';

export interface Payment {
  id: string;
  caseId: string;
  amount: number;
  currency: string;
  status: string;
  paymentMethod: string;
  createdAt: string;
  case?: {
    id: string;
    patient?: {
      id: string;
      name: string;
      email: string;
    };
  };
}

export interface FinanceSummary {
  totalAmount: number;
  totalRefunds: number;
  netAmount: number;
  count: number;
}

export interface PaymentsResponse {
  payments: Payment[];
  total: number;
  page: number;
  limit: number;
  summary: FinanceSummary;
}

export interface FinanceQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
  paymentMethod?: string;
  caseId?: string;
}

export const financeService = {
  getPayments: async (params?: FinanceQueryParams): Promise<PaymentsResponse> => {
    return apiClient.get<PaymentsResponse>('/api/admin/finance/payments', params);
  },

  getSettlements: async (params?: FinanceQueryParams): Promise<any> => {
    return apiClient.get<any>('/api/admin/finance/settlements', params);
  },

  getInvoices: async (params?: FinanceQueryParams): Promise<any> => {
    return apiClient.get<any>('/api/admin/finance/invoices', params);
  },

  getCommissions: async (params?: FinanceQueryParams): Promise<any> => {
    return apiClient.get<any>('/api/admin/finance/commissions', params);
  },

  getOverrides: async (params?: FinanceQueryParams): Promise<any> => {
    return apiClient.get<any>('/api/admin/finance/overrides', params);
  },

  createOverride: async (data: {
    paymentId: string;
    amount: number;
    reason: string;
    type: 'ADJUST' | 'WAIVE' | 'REFUND';
  }): Promise<any> => {
    return apiClient.post<any>('/api/admin/finance/overrides', data);
  },
};
