/**
 * Hospital App - Audit Logs API Service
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
  | 'ESCALATION_RESOLVE';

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
  getAll: async (filters?: AuditLogFilters & { page?: number; pageSize?: number }): Promise<AuditLogsResponse> => {
    const response = await apiClient.get<AuditLogsResponse>('/api/hospital/audit-logs', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<AuditLog> => {
    const response = await apiClient.get<AuditLog>(`/api/hospital/audit-logs/${id}`);
    return response.data;
  },

  getStats: async (filters?: AuditLogFilters): Promise<AuditLogStats> => {
    const response = await apiClient.get<AuditLogStats>('/api/hospital/audit-logs/stats', { params: filters });
    return response.data;
  },

  export: async (filters?: AuditLogFilters): Promise<{ url: string; expiresAt: string }> => {
    const response = await apiClient.post<{ url: string; expiresAt: string }>('/api/hospital/audit-logs/export', filters);
    return response.data;
  },
};
