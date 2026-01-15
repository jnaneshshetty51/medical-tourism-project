/**
 * Admin App - Audit Log API Service
 */

import apiClient from './client';

export interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export interface AuditLogsResponse {
  logs: AuditLog[];
  total: number;
  page: number;
  limit: number;
}

export interface AuditStats {
  totalLogs: number;
  byAction: Array<{ action: string; count: number }>;
  byResource: Array<{ resource: string; count: number }>;
  byUser: Array<{ userId: string; count: number }>;
}

export const auditService = {
  getLogs: async (params?: {
    page?: number;
    limit?: number;
    action?: string;
    resource?: string;
    userId?: string;
    resourceId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<AuditLogsResponse> => {
    try {
      const response = await apiClient.get('/api/admin/audit', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch audit logs');
    }
  },

  getLog: async (id: string): Promise<AuditLog> => {
    try {
      const response = await apiClient.get(`/api/admin/audit/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch audit log');
    }
  },

  getStats: async (params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<AuditStats> => {
    try {
      const response = await apiClient.get('/api/admin/audit/stats', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch audit stats');
    }
  },
};
