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
  resourceType?: string; // e.g., 'CASE', 'QUOTE', 'PAYMENT'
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
  recentActivity: number; // Last 24 hours
  failedActions: number;
}

export const auditLogsService = {
  /**
   * Get audit logs with filters and pagination
   */
  getAll: async (filters?: AuditLogFilters & { page?: number; pageSize?: number }): Promise<AuditLogsResponse> => {
    // const response = await apiClient.get<AuditLogsResponse>('/api/hospital/audit-logs', { params: filters });
    // return response.data;

    // Mock Data
    const mockLogs: AuditLog[] = [
      {
        id: '1',
        action: 'LOGIN',
        category: 'AUTHENTICATION',
        userId: 'user1',
        userName: 'Dr. Sarah Johnson',
        userEmail: 'sarah@hospital.com',
        userRole: 'HOSPITAL',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        ipAddress: '192.168.1.100',
        userAgent: 'Mobile App iOS 17.0',
        success: true,
        sessionId: 'session_123',
        country: 'India',
      },
      {
        id: '2',
        action: 'CASE_EDIT',
        category: 'CASE_MANAGEMENT',
        userId: 'user1',
        userName: 'Dr. Sarah Johnson',
        userEmail: 'sarah@hospital.com',
        userRole: 'HOSPITAL',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        ipAddress: '192.168.1.100',
        resourceType: 'CASE',
        resourceId: 'case_123',
        resourceName: 'Case #123 - Cardiac Surgery',
        success: true,
        details: {
          field: 'status',
          oldValue: 'IN_PROGRESS',
          newValue: 'COMPLETED',
          description: 'Case status updated to completed',
        },
        country: 'India',
        treatment: 'Cardiac Surgery',
      },
      {
        id: '3',
        action: 'DATA_ACCESS',
        category: 'DATA_ACCESS',
        userId: 'user2',
        userName: 'Admin User',
        userEmail: 'admin@hospital.com',
        userRole: 'ADMIN',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        ipAddress: '192.168.1.101',
        resourceType: 'PATIENT',
        resourceId: 'patient_456',
        resourceName: 'Patient Records',
        success: true,
        details: {
          description: 'Accessed patient medical records',
          metadata: { recordType: 'MEDICAL_HISTORY' },
        },
        country: 'India',
      },
      {
        id: '4',
        action: 'QUOTE_APPROVE',
        category: 'FINANCIAL',
        userId: 'user1',
        userName: 'Dr. Sarah Johnson',
        userEmail: 'sarah@hospital.com',
        userRole: 'HOSPITAL',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        ipAddress: '192.168.1.100',
        resourceType: 'QUOTE',
        resourceId: 'quote_789',
        resourceName: 'Quote #789',
        success: true,
        details: {
          description: 'Approved quote for $15,000',
          metadata: { amount: 15000, currency: 'USD' },
        },
        country: 'India',
        treatment: 'Orthopedic Surgery',
      },
      {
        id: '5',
        action: 'PAYMENT_CREATE',
        category: 'FINANCIAL',
        userId: 'user1',
        userName: 'Dr. Sarah Johnson',
        userEmail: 'sarah@hospital.com',
        userRole: 'HOSPITAL',
        timestamp: new Date(Date.now() - 172800000).toISOString(),
        ipAddress: '192.168.1.100',
        resourceType: 'PAYMENT',
        resourceId: 'payment_101',
        resourceName: 'Payment #101',
        success: true,
        details: {
          description: 'Created payment record for $5,000',
          metadata: { amount: 5000, currency: 'USD', paymentMethod: 'BANK_TRANSFER' },
        },
        country: 'India',
      },
      {
        id: '6',
        action: 'LOGIN',
        category: 'AUTHENTICATION',
        userId: 'user3',
        userName: 'Dr. Michael Chen',
        userEmail: 'michael@hospital.com',
        userRole: 'HOSPITAL',
        timestamp: new Date(Date.now() - 259200000).toISOString(),
        ipAddress: '192.168.1.102',
        userAgent: 'Mobile App Android 14',
        success: false,
        errorMessage: 'Invalid credentials',
        country: 'India',
      },
      {
        id: '7',
        action: 'DOCUMENT_UPLOAD',
        category: 'CASE_MANAGEMENT',
        userId: 'user1',
        userName: 'Dr. Sarah Johnson',
        userEmail: 'sarah@hospital.com',
        userRole: 'HOSPITAL',
        timestamp: new Date(Date.now() - 345600000).toISOString(),
        ipAddress: '192.168.1.100',
        resourceType: 'DOCUMENT',
        resourceId: 'doc_202',
        resourceName: 'Medical Report.pdf',
        success: true,
        details: {
          description: 'Uploaded medical report document',
          metadata: { fileSize: 2048576, fileType: 'application/pdf' },
        },
        country: 'India',
        treatment: 'Dental Implant',
      },
      {
        id: '8',
        action: 'ESCALATION_CREATE',
        category: 'CASE_MANAGEMENT',
        userId: 'user1',
        userName: 'Dr. Sarah Johnson',
        userEmail: 'sarah@hospital.com',
        userRole: 'HOSPITAL',
        timestamp: new Date(Date.now() - 432000000).toISOString(),
        ipAddress: '192.168.1.100',
        resourceType: 'ESCALATION',
        resourceId: 'escalation_303',
        resourceName: 'Patient Escalation #303',
        success: true,
        details: {
          description: 'Created patient escalation',
          metadata: { severity: 'HIGH', type: 'PATIENT_ESCALATION' },
        },
        country: 'India',
      },
    ];

    let filtered = [...mockLogs];

    if (filters?.action) {
      filtered = filtered.filter((log) => log.action === filters.action);
    }
    if (filters?.category) {
      filtered = filtered.filter((log) => log.category === filters.category);
    }
    if (filters?.userId) {
      filtered = filtered.filter((log) => log.userId === filters.userId);
    }
    if (filters?.resourceType) {
      filtered = filtered.filter((log) => log.resourceType === filters.resourceType);
    }
    if (filters?.resourceId) {
      filtered = filtered.filter((log) => log.resourceId === filters.resourceId);
    }
    if (filters?.success !== undefined) {
      filtered = filtered.filter((log) => log.success === filters.success);
    }
    if (filters?.startDate) {
      filtered = filtered.filter((log) => new Date(log.timestamp) >= new Date(filters.startDate!));
    }
    if (filters?.endDate) {
      filtered = filtered.filter((log) => new Date(log.timestamp) <= new Date(filters.endDate!));
    }
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (log) =>
          log.userName.toLowerCase().includes(searchLower) ||
          log.resourceName?.toLowerCase().includes(searchLower) ||
          log.action.toLowerCase().includes(searchLower)
      );
    }
    if (filters?.country) {
      filtered = filtered.filter((log) => log.country === filters.country);
    }
    if (filters?.treatment) {
      filtered = filtered.filter((log) => log.treatment === filters.treatment);
    }

    // Sort by timestamp descending
    filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const page = filters?.page || 1;
    const pageSize = filters?.pageSize || 20;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedLogs = filtered.slice(startIndex, endIndex);

    return {
      logs: paginatedLogs,
      total: filtered.length,
      page,
      pageSize,
      hasMore: endIndex < filtered.length,
    };
  },

  /**
   * Get audit log by ID
   */
  getById: async (id: string): Promise<AuditLog> => {
    // const response = await apiClient.get<AuditLog>(`/api/hospital/audit-logs/${id}`);
    // return response.data;

    // Mock Data
    return {
      id,
      action: 'CASE_EDIT',
      category: 'CASE_MANAGEMENT',
      userId: 'user1',
      userName: 'Dr. Sarah Johnson',
      userEmail: 'sarah@hospital.com',
      userRole: 'HOSPITAL',
      timestamp: new Date().toISOString(),
      ipAddress: '192.168.1.100',
      resourceType: 'CASE',
      resourceId: 'case_123',
      resourceName: 'Case #123',
      success: true,
      details: {
        field: 'status',
        oldValue: 'IN_PROGRESS',
        newValue: 'COMPLETED',
        description: 'Case status updated',
      },
    };
  },

  /**
   * Get audit log statistics
   */
  getStats: async (filters?: AuditLogFilters): Promise<AuditLogStats> => {
    // const response = await apiClient.get<AuditLogStats>('/api/hospital/audit-logs/stats', { params: filters });
    // return response.data;

    // Mock Data
    return {
      totalLogs: 1250,
      byCategory: {
        AUTHENTICATION: 320,
        DATA_ACCESS: 450,
        CASE_MANAGEMENT: 280,
        FINANCIAL: 150,
        SYSTEM: 50,
      },
      byAction: {
        LOGIN: 280,
        LOGOUT: 40,
        CASE_EDIT: 120,
        DATA_ACCESS: 450,
        QUOTE_APPROVE: 80,
        PAYMENT_CREATE: 70,
      },
      recentActivity: 45,
      failedActions: 12,
    };
  },

  /**
   * Export audit logs (for compliance)
   */
  export: async (filters?: AuditLogFilters): Promise<{ url: string; expiresAt: string }> => {
    // const response = await apiClient.post('/api/hospital/audit-logs/export', filters);
    // return response.data;

    // Mock Data
    return {
      url: 'https://storage.example.com/exports/audit-logs-2024-01-15.csv',
      expiresAt: new Date(Date.now() + 3600000).toISOString(),
    };
  },
};
