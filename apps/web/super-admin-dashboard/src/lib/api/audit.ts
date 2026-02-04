/**
 * Audit Logs API Service for Super Admin Dashboard
 */

import { apiClient } from './client';

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details: any;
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

export interface AuditQueryParams {
  page?: number;
  limit?: number;
  action?: string;
  resource?: string;
  userId?: string;
  resourceId?: string;
  startDate?: string;
  endDate?: string;
}

export const auditService = {
  getAll: async (params?: AuditQueryParams): Promise<AuditLogsResponse> => {
    return apiClient.get<AuditLogsResponse>('/api/admin/audit', params);
  },

  getById: async (id: string): Promise<AuditLog> => {
    return apiClient.get<AuditLog>(`/api/admin/audit/${id}`);
  },

  getStats: async (params?: { startDate?: string; endDate?: string }): Promise<any> => {
    return apiClient.get<any>('/api/admin/audit/stats', params);
  },
};
