/**
 * Admin App - Finance API Service
 */

import apiClient from './client';

export interface Payment {
  id: string;
  caseId: string;
  amount: number;
  currency: string;
  status: string;
  paymentMethod?: string;
  transactionId?: string;
  receiptNumber?: string;
  paidDate?: string;
  refundAmount?: number;
  case?: {
    id: string;
    treatmentType?: string;
    patient?: {
      id: string;
      name: string;
      email: string;
    };
  };
  invoice?: {
    id: string;
    invoiceNumber: string;
    url?: string;
  };
  refunds?: Array<{
    id: string;
    amount: number;
    status: string;
  }>;
}

export interface Settlement {
  id: string;
  hospitalId: string;
  paymentId: string;
  amount: number;
  commissionRate: number;
  baseAmount: number;
  status: string;
  periodStart: string;
  periodEnd: string;
  paidDate?: string;
  hospital?: {
    id: string;
    name: string;
  };
}

export interface Invoice {
  id: string;
  paymentId: string;
  invoiceNumber: string;
  url?: string;
  createdAt: string;
  payment?: {
    id: string;
    amount: number;
    case?: {
      id: string;
      treatmentType?: string;
      patient?: {
        id: string;
        name: string;
        email: string;
      };
    };
  };
}

export interface Commission extends Settlement {}

export interface FinancialOverride {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  details: any;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface PaymentsResponse {
  payments: Payment[];
  total: number;
  page: number;
  limit: number;
  summary: {
    totalAmount: number;
    totalRefunds: number;
    netAmount: number;
    count: number;
  };
}

export interface SettlementsResponse {
  settlements: Settlement[];
  total: number;
  page: number;
  limit: number;
  summary: {
    totalAmount: number;
    count: number;
  };
}

export interface InvoicesResponse {
  invoices: Invoice[];
  total: number;
  page: number;
  limit: number;
}

export interface CommissionsResponse {
  commissions: Commission[];
  total: number;
  page: number;
  limit: number;
  summary: {
    totalAmount: number;
    count: number;
  };
}

export interface OverridesResponse {
  overrides: FinancialOverride[];
  total: number;
  page: number;
  limit: number;
}

export const financeService = {
  getPayments: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
    paymentMethod?: string;
    caseId?: string;
  }): Promise<PaymentsResponse> => {
    try {
      const response = await apiClient.get('/api/admin/finance/payments', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch payments');
    }
  },

  getSettlements: async (params?: {
    page?: number;
    limit?: number;
    hospitalId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<SettlementsResponse> => {
    try {
      const response = await apiClient.get('/api/admin/finance/settlements', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch settlements');
    }
  },

  getInvoices: async (params?: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<InvoicesResponse> => {
    try {
      const response = await apiClient.get('/api/admin/finance/invoices', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch invoices');
    }
  },

  getCommissions: async (params?: {
    page?: number;
    limit?: number;
    hospitalId?: string;
    status?: string;
  }): Promise<CommissionsResponse> => {
    try {
      const response = await apiClient.get('/api/admin/finance/commissions', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch commissions');
    }
  },

  getOverrides: async (params?: {
    page?: number;
    limit?: number;
  }): Promise<OverridesResponse> => {
    try {
      const response = await apiClient.get('/api/admin/finance/overrides', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch overrides');
    }
  },

  createOverride: async (data: {
    paymentId: string;
    amount: number;
    reason: string;
    type: 'ADJUST' | 'WAIVE' | 'REFUND';
  }): Promise<{ success: boolean; payment: Payment }> => {
    try {
      const response = await apiClient.post('/api/admin/finance/overrides', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to create override');
    }
  },
};
