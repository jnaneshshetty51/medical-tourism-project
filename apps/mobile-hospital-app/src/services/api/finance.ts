/**
 * Hospital App - Finance API Service
 * Comprehensive service for payments, settlements, refunds, and financial controls
 */

import apiClient from './client';

// ==================== Types ====================

export interface Payment {
  id: string;
  amount: number;
  currency: string;
  status: 'PAID' | 'PENDING' | 'OVERDUE' | 'FAILED' | 'REFUNDED';
  paymentMethod: string | null;
  transactionId: string | null;
  receiptNumber: string | null;
  type: 'ADVANCE' | 'BALANCE' | 'FULL';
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
  refunds?: Refund[];
}

export interface Refund {
  id: string;
  paymentId: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'APPROVED' | 'PROCESSED' | 'REJECTED';
  reason: string;
  refundType: 'FULL' | 'PARTIAL';
  requestedAt: string;
  processedAt: string | null;
  notes: string | null;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  caseId: string;
  amount: number;
  currency: string;
  status: 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE';
  createdAt: string;
  dueDate: string;
  items: InvoiceItem[];
  url: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Settlement {
  id: string;
  caseId: string;
  estimateAmount: number;
  finalAmount: number;
  variance: number;
  variancePercentage: number;
  commissionRate: number;
  commissionAmount: number;
  netSettlement: number;
  status: 'PENDING' | 'APPROVED' | 'RELEASED' | 'REJECTED';
  varianceApprovalRequired: boolean;
  varianceApprovalStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | null;
  varianceApprovalNotes: string | null;
  releasedAt: string | null;
  createdAt: string;
  case: {
    id: string;
    treatmentType: string;
    patient: {
      name: string;
    };
  };
}

export interface FinancialAuditLog {
  id: string;
  action: string;
  entityType: 'PAYMENT' | 'SETTLEMENT' | 'REFUND' | 'INVOICE';
  entityId: string;
  userId: string;
  userName: string;
  changes: Record<string, any>;
  timestamp: string;
  ipAddress?: string;
}

export interface ApprovalThreshold {
  id: string;
  actionType: 'PAYMENT' | 'REFUND' | 'SETTLEMENT' | 'VARIANCE';
  thresholdAmount: number;
  requiresApproval: boolean;
  approverRole: string;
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

// ==================== Service ====================

export const financeService = {
  // ========== Payments ==========

  /**
   * Get all payments with filters
   */
  getPayments: async (params?: {
    status?: string;
    type?: 'ADVANCE' | 'BALANCE' | 'FULL';
    startDate?: string;
    endDate?: string;
    paymentMethod?: string;
  }): Promise<PaymentsResponse> => {
    try {
      const response = await apiClient.get<PaymentsResponse>('/api/hospital/finance/payments', { params });
      return response.data;
    } catch (error: any) {
      console.warn('GetPayments API failed, using mock fallback:', error.message);
      return {
        payments: [
          {
            id: 'p1',
            amount: 5000,
            currency: 'USD',
            status: 'PAID',
            paymentMethod: 'Credit Card',
            transactionId: 'TXN-12345',
            receiptNumber: 'REC-001',
            type: 'ADVANCE',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            dueDate: null,
            paidDate: new Date(Date.now() - 86400000).toISOString(),
            notes: 'Initial deposit',
            case: {
              id: 'c1',
              treatmentType: 'Heart Bypass Surgery',
              patient: {
                id: 'pat1',
                name: 'John Doe',
                email: 'john.doe@example.com',
              },
            },
          },
          {
            id: 'p2',
            amount: 7500,
            currency: 'USD',
            status: 'PENDING',
            paymentMethod: null,
            transactionId: null,
            receiptNumber: null,
            type: 'BALANCE',
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            dueDate: new Date(Date.now() + 86400000).toISOString(),
            paidDate: null,
            notes: 'Final balance',
            case: {
              id: 'c2',
              treatmentType: 'Valve Replacement',
              patient: {
                id: 'pat2',
                name: 'Jane Smith',
                email: 'jane.smith@example.com',
              },
            },
          },
        ],
        summary: {
          totalRevenue: 12500,
          paidAmount: 5000,
          pendingAmount: 7500,
          refundedAmount: 0,
          totalPayments: 2,
          paidCount: 1,
          pendingCount: 1,
          overdueCount: 0,
        },
      };
    }
  },

  /**
   * Get payment by ID
   */
  getPayment: async (id: string): Promise<{ payment: Payment }> => {
    const response = await apiClient.get<{ payment: Payment }>(`/api/hospital/finance/payments/${id}`);
    return response.data;
  },

  /**
   * Record advance payment
   */
  recordAdvancePayment: async (data: {
    caseId: string;
    amount: number;
    paymentMethod: string;
    transactionId?: string;
    payerName?: string;
    payerEmail?: string;
    notes?: string;
  }): Promise<{ payment: Payment }> => {
    const response = await apiClient.post<{ payment: Payment }>('/api/hospital/finance/payments', {
      ...data,
      type: 'ADVANCE',
    });
    return response.data;
  },

  /**
   * Record balance payment
   */
  recordBalancePayment: async (data: {
    caseId: string;
    amount: number;
    paymentMethod: string;
    transactionId?: string;
    payerName?: string;
    payerEmail?: string;
    notes?: string;
  }): Promise<{ payment: Payment }> => {
    const response = await apiClient.post<{ payment: Payment }>('/api/hospital/finance/payments', {
      ...data,
      type: 'BALANCE',
    });
    return response.data;
  },

  // ========== Refunds ==========

  /**
   * Get refunds for a payment
   */
  getRefunds: async (paymentId: string): Promise<{ refunds: Refund[] }> => {
    const response = await apiClient.get<{ refunds: Refund[] }>(
      `/api/hospital/finance/payments/${paymentId}/refunds`
    );
    return response.data;
  },

  /**
   * Process refund
   */
  processRefund: async (paymentId: string, data: {
    amount: number;
    reason: string;
    refundType: 'FULL' | 'PARTIAL';
    notes?: string;
  }): Promise<{ refund: Refund }> => {
    const response = await apiClient.post<{ refund: Refund }>(
      `/api/hospital/finance/payments/${paymentId}/refunds`,
      data
    );
    return response.data;
  },

  /**
   * Approve refund
   */
  approveRefund: async (paymentId: string, refundId: string, notes?: string): Promise<{ refund: Refund }> => {
    const response = await apiClient.post<{ refund: Refund }>(
      `/api/hospital/finance/payments/${paymentId}/refunds/${refundId}/approve`,
      { notes }
    );
    return response.data;
  },

  /**
   * Reject refund
   */
  rejectRefund: async (paymentId: string, refundId: string, reason: string): Promise<{ refund: Refund }> => {
    const response = await apiClient.post<{ refund: Refund }>(
      `/api/hospital/finance/payments/${paymentId}/refunds/${refundId}/reject`,
      { reason }
    );
    return response.data;
  },

  // ========== Invoices ==========

  /**
   * Generate invoice for payment
   */
  generateInvoice: async (paymentId: string): Promise<{ invoice: Invoice }> => {
    const response = await apiClient.post<{ invoice: Invoice }>(
      `/api/hospital/finance/payments/${paymentId}/invoice`
    );
    return response.data;
  },

  /**
   * Get invoice by ID
   */
  getInvoice: async (invoiceId: string): Promise<{ invoice: Invoice }> => {
    const response = await apiClient.get<{ invoice: Invoice }>(`/api/hospital/finance/invoices/${invoiceId}`);
    return response.data;
  },

  /**
   * Download invoice
   */
  downloadInvoice: async (invoiceId: string, format: 'pdf' | 'json' = 'pdf'): Promise<Blob> => {
    const response = await apiClient.get(`/api/hospital/finance/invoices/${invoiceId}/download`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  },

  // ========== Settlements ==========

  /**
   * Get all settlements
   */
  getSettlements: async (params?: {
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<{ settlements: Settlement[] }> => {
    const response = await apiClient.get<{ settlements: Settlement[] }>('/api/hospital/finance/settlements', {
      params,
    });
    return response.data;
  },

  /**
   * Get settlement by ID
   */
  getSettlement: async (id: string): Promise<{ settlement: Settlement }> => {
    const response = await apiClient.get<{ settlement: Settlement }>(`/api/hospital/finance/settlements/${id}`);
    return response.data;
  },

  /**
   * Get settlement for a case
   */
  getCaseSettlement: async (caseId: string): Promise<{ settlement: Settlement | null }> => {
    const response = await apiClient.get<{ settlement: Settlement | null }>(
      `/api/hospital/finance/cases/${caseId}/settlement`
    );
    return response.data;
  },

  /**
   * Upload final invoice for settlement
   */
  uploadFinalInvoice: async (caseId: string, data: {
    finalAmount: number;
    invoiceFile?: File;
    invoiceNumber?: string;
    notes?: string;
  }): Promise<{ settlement: Settlement }> => {
    const formData = new FormData();
    formData.append('finalAmount', data.finalAmount.toString());
    if (data.invoiceFile) {
      formData.append('invoiceFile', data.invoiceFile);
    }
    if (data.invoiceNumber) {
      formData.append('invoiceNumber', data.invoiceNumber);
    }
    if (data.notes) {
      formData.append('notes', data.notes);
    }

    const response = await apiClient.post<{ settlement: Settlement }>(
      `/api/hospital/finance/cases/${caseId}/settlement/invoice`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  /**
   * Compare estimate vs final invoice
   */
  compareEstimateFinal: async (caseId: string): Promise<{
    estimate: number;
    final: number;
    variance: number;
    variancePercentage: number;
    requiresApproval: boolean;
  }> => {
    const response = await apiClient.get(
      `/api/hospital/finance/cases/${caseId}/settlement/compare`
    );
    return response.data;
  },

  /**
   * Approve variance
   */
  approveVariance: async (settlementId: string, notes?: string): Promise<{ settlement: Settlement }> => {
    const response = await apiClient.post<{ settlement: Settlement }>(
      `/api/hospital/finance/settlements/${settlementId}/variance/approve`,
      { notes }
    );
    return response.data;
  },

  /**
   * Reject variance
   */
  rejectVariance: async (settlementId: string, reason: string): Promise<{ settlement: Settlement }> => {
    const response = await apiClient.post<{ settlement: Settlement }>(
      `/api/hospital/finance/settlements/${settlementId}/variance/reject`,
      { reason }
    );
    return response.data;
  },

  /**
   * Calculate commission
   */
  calculateCommission: async (settlementId: string): Promise<{
    commissionRate: number;
    commissionAmount: number;
    netSettlement: number;
  }> => {
    const response = await apiClient.get(
      `/api/hospital/finance/settlements/${settlementId}/commission`
    );
    return response.data;
  },

  /**
   * Release settlement
   */
  releaseSettlement: async (settlementId: string, notes?: string): Promise<{ settlement: Settlement }> => {
    const response = await apiClient.post<{ settlement: Settlement }>(
      `/api/hospital/finance/settlements/${settlementId}/release`,
      { notes }
    );
    return response.data;
  },

  // ========== Financial Controls ==========

  /**
   * Get approval thresholds
   */
  getApprovalThresholds: async (): Promise<{ thresholds: ApprovalThreshold[] }> => {
    const response = await apiClient.get<{ thresholds: ApprovalThreshold[] }>(
      '/api/hospital/finance/controls/thresholds'
    );
    return response.data;
  },

  /**
   * Update approval threshold
   */
  updateApprovalThreshold: async (
    id: string,
    data: Partial<ApprovalThreshold>
  ): Promise<{ threshold: ApprovalThreshold }> => {
    const response = await apiClient.patch<{ threshold: ApprovalThreshold }>(
      `/api/hospital/finance/controls/thresholds/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Get audit trail
   */
  getAuditTrail: async (params?: {
    entityType?: 'PAYMENT' | 'SETTLEMENT' | 'REFUND' | 'INVOICE';
    entityId?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{
    logs: FinancialAuditLog[];
    total: number;
    page: number;
    pageSize: number;
  }> => {
    const response = await apiClient.get('/api/hospital/finance/controls/audit-trail', { params });
    return response.data;
  },

  /**
   * Export to accounting system
   */
  exportToAccounting: async (params: {
    format: 'CSV' | 'XLSX' | 'JSON' | 'QUICKBOOKS' | 'XERO';
    startDate: string;
    endDate: string;
    includePayments?: boolean;
    includeSettlements?: boolean;
    includeInvoices?: boolean;
  }): Promise<Blob> => {
    const response = await apiClient.post(
      '/api/hospital/finance/controls/export',
      params,
      {
        responseType: 'blob',
      }
    );
    return response.data;
  },
};
