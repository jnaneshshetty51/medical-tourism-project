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
  byAction: Record<string, number>;
  byCategory: Record<string, number>;
  recentActivity: number;
  failedActions: number;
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
      // Map client params to backend params
      const backendParams: Record<string, any> = {
        page: params?.page,
        pageSize: params?.limit,
        action: params?.action,
        resourceType: params?.resource,
        userId: params?.userId,
        resourceId: params?.resourceId,
        startDate: params?.startDate,
        endDate: params?.endDate,
      };
      // Remove undefined values
      Object.keys(backendParams).forEach(k => backendParams[k] === undefined && delete backendParams[k]);

      const response = await apiClient.get('/api/admin/audit-logs', { params: backendParams });
      const data = response.data;

      // Normalize backend response to client interface
      const logs: AuditLog[] = (data.logs || []).map((log: any) => ({
        id: log.id,
        userId: log.userId,
        action: log.action,
        resource: log.resourceType || log.resource || '',
        resourceId: log.resourceId,
        details: log.details,
        ipAddress: log.ipAddress,
        userAgent: log.userAgent,
        createdAt: log.timestamp || log.createdAt,
        user: log.user || (log.userName ? {
          id: log.userId || '',
          name: log.userName,
          email: log.userEmail || '',
          role: log.userRole || '',
        } : undefined),
      }));

      return {
        logs,
        total: data.total || 0,
        page: data.page || 1,
        limit: data.pageSize || data.limit || 20,
      };
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch audit logs');
    }
  },

  getLog: async (id: string): Promise<AuditLog> => {
    try {
      const response = await apiClient.get(`/api/admin/audit-logs/${id}`);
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
      const response = await apiClient.post('/api/admin/audit-logs', { filters: params || {} });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to fetch audit stats');
    }
  },
};
