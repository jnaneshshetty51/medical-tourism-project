/**
 * Hospital App - Payments API Service
 */

import apiClient from './client';

export interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: string;
  paymentMethod: string | null;
  transactionId: string | null;
  receiptNumber: string | null;
  createdAt: string;
  dueDate: string | null;
  paidDate: string | null;
  agingDays?: number;
  isOverdue?: boolean;
  notes: string | null;
  case: {
    id: string;
    treatmentType: string;
    patient: {
      id: string;
      name: string;
      email: string;
    };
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
    totalRevenue: number;
    paidAmount: number;
    pendingAmount: number;
    refundedAmount: number;
    totalPayments: number;
    paidCount: number;
    pendingCount: number;
    overdueCount: number;
  };
}

export interface PaymentHistory {
  payments: Payment[];
  total: number;
  page: number;
  pageSize: number;
}

export interface FinancialReport {
  reportData: any;
  format: 'json' | 'csv' | 'excel' | 'pdf';
}

export interface PaymentReminder {
  id: string;
  paymentId: string;
  reminderDate: string;
  sentAt: string | null;
  status: 'PENDING' | 'SENT' | 'CANCELLED';
}

export const paymentsService = {
  /**
   * Get all payments
   */
  getAll: async (params?: {
    status?: string;
    startDate?: string;
    endDate?: string;
    paymentMethod?: string;
  }): Promise<PaymentsResponse> => {
    const response = await apiClient.get<PaymentsResponse>('/api/hospital/finance/payments', { params });
    return response.data;
  },

  /**
   * Get payment by ID
   */
  getById: async (id: string): Promise<{ payment: Payment }> => {
    const response = await apiClient.get<{ payment: Payment }>(`/api/hospital/finance/payments/${id}`);
    return response.data;
  },

  /**
   * Get payment history
   */
  getHistory: async (params?: {
    startDate?: string;
    endDate?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PaymentHistory> => {
    const response = await apiClient.get<PaymentHistory>('/api/hospital/finance/payments/history', { params });
    return response.data;
  },

  /**
   * Generate invoice for payment
   */
  generateInvoice: async (paymentId: string): Promise<{ invoiceUrl: string; invoiceNumber: string }> => {
    const response = await apiClient.post<{ invoiceUrl: string; invoiceNumber: string }>(
      `/api/hospital/finance/payments/${paymentId}/invoice`
    );
    return response.data;
  },

  /**
   * Download invoice
   */
  downloadInvoice: async (paymentId: string, format: 'pdf' | 'json' = 'pdf'): Promise<Blob> => {
    const response = await apiClient.get(`/api/hospital/finance/payments/${paymentId}/invoice/download`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Create payment reminder
   */
  createReminder: async (paymentId: string, reminderDate: string): Promise<{ reminder: PaymentReminder }> => {
    const response = await apiClient.post<{ reminder: PaymentReminder }>(
      `/api/hospital/finance/payments/${paymentId}/reminders`,
      { reminderDate }
    );
    return response.data;
  },

  /**
   * Get payment reminders
   */
  getReminders: async (paymentId: string): Promise<{ reminders: PaymentReminder[] }> => {
    const response = await apiClient.get<{ reminders: PaymentReminder[] }>(
      `/api/hospital/finance/payments/${paymentId}/reminders`
    );
    return response.data;
  },

  /**
   * Cancel payment reminder
   */
  cancelReminder: async (paymentId: string, reminderId: string): Promise<void> => {
    await apiClient.delete(`/api/hospital/finance/payments/${paymentId}/reminders/${reminderId}`);
  },

  /**
   * Generate financial report
   */
  generateReport: async (params: {
    reportType: 'summary' | 'payments' | 'revenue' | 'outstanding';
    startDate?: string;
    endDate?: string;
    format?: 'json' | 'csv' | 'excel' | 'pdf';
  }): Promise<FinancialReport> => {
    const response = await apiClient.get<FinancialReport>('/api/hospital/finance/reports', { params });
    return response.data;
  },

  /**
   * Upload final invoice for a case
   */
  uploadInvoice: async (caseId: string, invoiceData: any): Promise<{ success: boolean }> => {
    const response = await apiClient.post(`/api/hospital/finance/cases/${caseId}/invoice`, invoiceData);
    return response.data;
  },

  /**
   * Get settlement details for a case
   */
  getSettlementDetails: async (caseId: string): Promise<any> => {
    const response = await apiClient.get(`/api/hospital/finance/cases/${caseId}/settlement`);
    return response.data;
  },
};
