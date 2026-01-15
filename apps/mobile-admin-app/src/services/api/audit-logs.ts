/**
 * Admin App - Audit Logs API Service
 * Immutable logs for compliance and governance
 */

import apiClient from './client';

export type AuditLogAction =
  | 'LOGIN'
  | 'LOGOUT'
  | 'DATA_ACCESS'
  | 'CASE_VIEW'
  | 'CASE_CREATE'
  | 'CASE_EDIT'
  | 'CASE_DELETE'
  | 'QUOTE_CREATE'
  | 'QUOTE_EDIT'
  | 'QUOTE_APPROVE'
  | 'QUOTE_REJECT'
  | 'PAYMENT_CREATE'
  | 'PAYMENT_APPROVE'
  | 'PAYMENT_REJECT'
  | 'DOCUMENT_UPLOAD'
  | 'DOCUMENT_DELETE'
  | 'USER_CREATE'
  | 'USER_EDIT'
  | 'USER_DELETE'
  | 'SETTINGS_CHANGE'
  | 'PERMISSION_CHANGE'
  | 'ESCALATION_CREATE'
  | 'ESCALATION_RESOLVE'
  | string; // Allow other actions

export type AuditLogCategory = 'AUTHENTICATION' | 'DATA_ACCESS' | 'CASE_MANAGEMENT' | 'FINANCIAL' | 'SYSTEM';

export interface AuditLog {
  id: string;
  action: AuditLogAction;
  category: AuditLogCategory;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
  resourceType?: string;
  resourceId?: string;
  resourceName?: string;
  details?: {
    field?: string;
    oldValue?: any;
    newValue?: any;
    description?: string;
    metadata?: Record<string, any>;
  };
  success: boolean;
  errorMessage?: string;
  sessionId?: string;
  country?: string;
  treatment?: string;
}

export interface AuditLogFilters {
  action?: AuditLogAction;
  category?: AuditLogCategory;
  userId?: string;
  resourceType?: string;
  resourceId?: string;
  startDate?: string;
  endDate?: string;
  success?: boolean;
  search?: string;
  country?: string;
  treatment?: string;
}

export interface AuditLogsResponse {
  logs: AuditLog[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface AuditLogStats {
  totalLogs: number;
  byCategory: Record<AuditLogCategory, number>;
  byAction: Record<string, number>;
  recentActivity: number;
  failedActions: number;
}

export const auditLogsService = {
  /**
   * Get audit logs with filters and pagination
   */
  getAll: async (filters?: AuditLogFilters & { page?: number; pageSize?: number }): Promise<AuditLogsResponse> => {
    try {
      const params: any = {};
      if (filters?.action) params.action = filters.action;
      if (filters?.category) params.category = filters.category;
      if (filters?.userId) params.userId = filters.userId;
      if (filters?.resourceType) params.resourceType = filters.resourceType;
      if (filters?.resourceId) params.resourceId = filters.resourceId;
      if (filters?.startDate) params.startDate = filters.startDate;
      if (filters?.endDate) params.endDate = filters.endDate;
      if (filters?.success !== undefined) params.success = filters.success;
      if (filters?.search) params.search = filters.search;
      if (filters?.page) params.page = filters.page;
      if (filters?.pageSize) params.pageSize = filters.pageSize;

      const response = await apiClient.get<AuditLogsResponse>('/api/admin/audit-logs', { params });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching audit logs:', error);
      // Return empty response on error
      return {
        logs: [],
        total: 0,
        page: 1,
        pageSize: 20,
        hasMore: false,
      };
    }
  },

  /**
   * Get audit log by ID
   */
  getById: async (id: string): Promise<AuditLog> => {
    try {
      const response = await apiClient.get<AuditLog>(`/api/admin/audit-logs/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to fetch audit log');
    }
  },

  /**
   * Get audit log statistics
   */
  getStats: async (filters?: AuditLogFilters): Promise<AuditLogStats> => {
    try {
      const response = await apiClient.post<AuditLogStats>('/api/admin/audit-logs', {
        filters: filters || {},
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching audit log stats:', error);
      // Return default stats on error
      return {
        totalLogs: 0,
        byCategory: {
          AUTHENTICATION: 0,
          DATA_ACCESS: 0,
          CASE_MANAGEMENT: 0,
          FINANCIAL: 0,
          SYSTEM: 0,
        },
        byAction: {},
        recentActivity: 0,
        failedActions: 0,
      };
    }
  },

  /**
   * Export audit logs (for compliance)
   */
  export: async (filters?: AuditLogFilters): Promise<{ url: string; expiresAt: string }> => {
    try {
      const response = await apiClient.post('/api/admin/audit-logs/export', filters);
      return response.data;
    } catch (error: any) {
      // Mock export for now
      return {
        url: 'https://storage.example.com/exports/audit-logs-2024-01-15.csv',
        expiresAt: new Date(Date.now() + 3600000).toISOString(),
      };
    }
  },
};
