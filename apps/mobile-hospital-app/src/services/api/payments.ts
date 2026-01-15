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
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<PaymentsResponse>('/api/hospital/finance/payments', { params });
    // return response.data;

    // Mock Data for development
    const payments: Payment[] = [
      {
        id: 'pay1',
        amount: 5000,
        currency: 'USD',
        status: 'PAID',
        paymentMethod: 'WIRE_TRANSFER',
        transactionId: 'TXN-99821',
        receiptNumber: 'RCPT-1002',
        createdAt: '2023-11-10T10:00:00Z',
        dueDate: '2023-11-15T00:00:00Z',
        paidDate: '2023-11-12T14:30:00Z',
        notes: 'Deposit for Heart Bypass surgery.',
        case: {
          id: 'c1',
          treatmentType: 'Heart Bypass Surgery',
          patient: {
            id: 'p1',
            name: 'John Doe',
            email: 'john.doe@example.com',
          },
        },
        invoice: {
          id: 'inv1',
          invoiceNumber: 'INV-2023-001',
          url: 'https://example.com/invoices/inv1.pdf',
        },
      },
      {
        id: 'pay2',
        amount: 3500,
        currency: 'USD',
        status: 'PENDING',
        paymentMethod: null,
        transactionId: null,
        receiptNumber: null,
        createdAt: '2023-11-18T09:00:00Z',
        dueDate: '2023-11-25T00:00:00Z',
        paidDate: null,
        notes: 'Interim payment for Knee Replacement.',
        case: {
          id: 'c2',
          treatmentType: 'Knee Replacement',
          patient: {
            id: 'p2',
            name: 'Jane Smith',
            email: 'jane.smith@example.com',
          },
        },
      },
      {
        id: 'pay3',
        amount: 1500,
        currency: 'USD',
        status: 'OVERDUE',
        paymentMethod: null,
        transactionId: null,
        receiptNumber: null,
        createdAt: '2023-10-25T10:00:00Z',
        dueDate: '2023-11-05T00:00:00Z',
        paidDate: null,
        isOverdue: true,
        agingDays: 15,
        notes: 'Follow-up consultation fees.',
        case: {
          id: 'c3',
          treatmentType: 'Dental Implant',
          patient: {
            id: 'p3',
            name: 'Robert Brown',
            email: 'robert.b@example.com',
          },
        },
      },
    ];

    return {
      payments,
      summary: {
        totalRevenue: 10000,
        paidAmount: 5000,
        pendingAmount: 3500,
        refundedAmount: 0,
        totalPayments: 3,
        paidCount: 1,
        pendingCount: 1,
        overdueCount: 1,
      },
    };
  },

  /**
   * Get payment by ID
   */
  getById: async (id: string): Promise<{ payment: Payment }> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<{ payment: Payment }>(`/api/hospital/finance/payments/${id}`);
    // return response.data;

    // Mock Data for development
    return {
      payment: {
        id,
        amount: 5000,
        currency: 'USD',
        status: 'PAID',
        paymentMethod: 'WIRE_TRANSFER',
        transactionId: 'TXN-99821',
        receiptNumber: 'RCPT-1002',
        createdAt: '2023-11-10T10:00:00Z',
        dueDate: '2023-11-15T00:00:00Z',
        paidDate: '2023-11-12T14:30:00Z',
        notes: 'Deposit for Heart Bypass surgery.',
        case: {
          id: 'c1',
          treatmentType: 'Heart Bypass Surgery',
          patient: {
            id: 'p1',
            name: 'John Doe',
            email: 'john.doe@example.com',
          },
        },
        invoice: {
          id: 'inv1',
          invoiceNumber: 'INV-2023-001',
          url: 'https://example.com/invoices/inv1.pdf',
        },
      },
    };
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
    // const response = await apiClient.post(`/api/hospital/finance/cases/${caseId}/invoice`, invoiceData);
    // return response.data;
    console.log(`Invoice uploaded for case ${caseId}:`, invoiceData);
    return { success: true };
  },

  /**
   * Get settlement details for a case
   */
  getSettlementDetails: async (caseId: string): Promise<any> => {
    // const response = await apiClient.get(`/api/hospital/finance/cases/${caseId}/settlement`);
    // return response.data;
    return {
      caseId,
      estimateAmount: 12500,
      finalAmount: 12800,
      variance: 300,
      commissionRate: 0.1,
      commissionAmount: 1280,
      netSettlement: 11520,
      status: 'PENDING',
    };
  },
};
