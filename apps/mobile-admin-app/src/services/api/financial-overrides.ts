/**
 * Admin App - Financial Overrides API Service
 */

import apiClient from './client';

export interface FinancialOverride {
  id: string;
  type: OverrideType;
  status: OverrideStatus;
  entityType: 'PAYMENT' | 'COMMISSION' | 'SETTLEMENT' | 'INVOICE';
  entityId: string;
  entityReference?: string;
  originalAmount: number;
  overrideAmount: number;
  reason: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  createdBy: string;
  createdByName: string;
}

export type OverrideType = 'DISCOUNT' | 'PENALTY' | 'ADJUSTMENT' | 'WAIVER' | 'BONUS';
export type OverrideStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'APPLIED';

export interface FinancialOverridesResponse {
  overrides: FinancialOverride[];
  total: number;
  page: number;
  limit: number;
}

export interface FinancialOverrideStats {
  totalPending: number;
  totalApproved: number;
  totalRejected: number;
  totalAmount: number;
  byType: Record<OverrideType, number>;
}

export const financialOverridesService = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: OverrideStatus;
    type?: OverrideType;
    entityType?: string;
    search?: string;
  }): Promise<FinancialOverridesResponse> => {
    try {
      const response = await apiClient.get<FinancialOverridesResponse>('/api/admin/financial-overrides', { params });
      return response.data;
    } catch (error: any) {
      // Mock data for development
      return {
        overrides: [
          {
            id: '1',
            type: 'DISCOUNT',
            status: 'PENDING',
            entityType: 'PAYMENT',
            entityId: 'payment_123',
            entityReference: 'PAY-2024-001',
            originalAmount: 10000,
            overrideAmount: 8500,
            reason: 'Patient hardship discount',
            createdAt: new Date().toISOString(),
            createdBy: 'admin1',
            createdByName: 'Super Admin',
          },
          {
            id: '2',
            type: 'PENALTY',
            status: 'APPROVED',
            entityType: 'SETTLEMENT',
            entityId: 'settlement_456',
            entityReference: 'SET-2024-002',
            originalAmount: 5000,
            overrideAmount: 4500,
            reason: 'SLA violation penalty',
            approvedBy: 'admin2',
            approvedAt: new Date(Date.now() - 86400000).toISOString(),
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            createdBy: 'admin1',
            createdByName: 'Super Admin',
          },
        ],
        total: 2,
        page: 1,
        limit: 20,
      };
    }
  },

  getById: async (id: string): Promise<FinancialOverride> => {
    try {
      const response = await apiClient.get<FinancialOverride>(`/api/admin/financial-overrides/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Financial override not found');
    }
  },

  create: async (override: {
    type: OverrideType;
    entityType: 'PAYMENT' | 'COMMISSION' | 'SETTLEMENT' | 'INVOICE';
    entityId: string;
    originalAmount: number;
    overrideAmount: number;
    reason: string;
  }): Promise<FinancialOverride> => {
    try {
      const response = await apiClient.post<FinancialOverride>('/api/admin/financial-overrides', override);
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to create financial override');
    }
  },

  approve: async (id: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/financial-overrides/${id}/approve`);
    } catch (error: any) {
      throw new Error('Failed to approve financial override');
    }
  },

  reject: async (id: string, reason: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/financial-overrides/${id}/reject`, { reason });
    } catch (error: any) {
      throw new Error('Failed to reject financial override');
    }
  },

  getStats: async (): Promise<FinancialOverrideStats> => {
    try {
      const response = await apiClient.get<FinancialOverrideStats>('/api/admin/financial-overrides/stats');
      return response.data;
    } catch (error: any) {
      // Mock data
      return {
        totalPending: 5,
        totalApproved: 25,
        totalRejected: 3,
        totalAmount: 125000,
        byType: {
          DISCOUNT: 15,
          PENALTY: 8,
          ADJUSTMENT: 5,
          WAIVER: 2,
          BONUS: 3,
        },
      };
    }
  },
};
