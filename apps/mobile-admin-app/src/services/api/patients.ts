/**
 * Admin App - Patients API Service
 */

import apiClient from './client';

export interface Patient {
  id: string;
  anonymizedId: string;
  country: string;
  language: string;
  consentAccepted: boolean;
  legalAcceptance: {
    termsAccepted: boolean;
    privacyAccepted: boolean;
    dataSharingAccepted: boolean;
    medicalDisclaimerAccepted: boolean;
    acceptedAt: string;
  };
  cases: Case[];
  createdAt: string;
  updatedAt: string;
}

export interface Case {
  id: string;
  patientId: string;
  status: CaseStatus;
  treatmentType: string;
  caseManager?: {
    id: string;
    name: string;
    email: string;
  };
  isLocked: boolean;
  isPaused: boolean;
  isCancelled: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CaseStatus = 'NEW' | 'REVIEW' | 'QUOTE_SHARED' | 'TREATMENT' | 'COMPLETED' | 'CLOSED' | 'CANCELLED';

export interface CaseTimelineEntry {
  id: string;
  caseId: string;
  action: string;
  performedBy: string;
  details: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface MedicalDataAccess {
  reportAccessPermissions: {
    canViewReports: boolean;
    canDownloadReports: boolean;
    canShareReports: boolean;
  };
  medicalDisclaimerEnforced: boolean;
  dataSharingConsent: {
    consented: boolean;
    consentedAt?: string;
    revokedAt?: string;
  };
}

export interface PatientsResponse {
  patients: Patient[];
  total: number;
  page: number;
  limit: number;
}

export interface PatientDetailResponse {
  patient: Patient;
  medicalDataAccess: MedicalDataAccess;
  caseTimelines: Record<string, CaseTimelineEntry[]>;
}

export const patientsService = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    country?: string;
    hasActiveCases?: boolean;
  }): Promise<PatientsResponse> => {
    try {
      const response = await apiClient.get<PatientsResponse>('/api/admin/patients', { params });
      return response.data;
    } catch (error: any) {
      // Mock data for development
      return {
        patients: [
          {
            id: '1',
            anonymizedId: 'PAT-2024-001',
            country: 'USA',
            language: 'en',
            consentAccepted: true,
            legalAcceptance: {
              termsAccepted: true,
              privacyAccepted: true,
              dataSharingAccepted: true,
              medicalDisclaimerAccepted: true,
              acceptedAt: new Date().toISOString(),
            },
            cases: [
              {
                id: 'case1',
                patientId: '1',
                status: 'TREATMENT',
                treatmentType: 'Cardiac Surgery',
                caseManager: { id: 'm1', name: 'John Manager', email: 'john@example.com' },
                isLocked: false,
                isPaused: false,
                isCancelled: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
            ],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        total: 1,
        page: 1,
        limit: 20,
      };
    }
  },

  getById: async (id: string): Promise<PatientDetailResponse> => {
    try {
      const response = await apiClient.get<PatientDetailResponse>(`/api/admin/patients/${id}`);
      return response.data;
    } catch (error: any) {
      // Mock data
      throw new Error('Patient not found');
    }
  },

  createCase: async (patientId: string, caseData: {
    treatmentType: string;
    caseManagerId?: string;
  }): Promise<Case> => {
    try {
      const response = await apiClient.post<Case>(`/api/admin/patients/${patientId}/cases`, caseData);
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to create case');
    }
  },

  updateCase: async (caseId: string, updates: {
    status?: CaseStatus;
    caseManagerId?: string;
    justification?: string;
  }): Promise<Case> => {
    try {
      const response = await apiClient.put<Case>(`/api/admin/cases/${caseId}`, updates);
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to update case');
    }
  },

  lockCase: async (caseId: string, reason: string): Promise<Case> => {
    try {
      const response = await apiClient.post<Case>(`/api/admin/cases/${caseId}/lock`, { reason });
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to lock case');
    }
  },

  pauseCase: async (caseId: string, reason: string): Promise<Case> => {
    try {
      const response = await apiClient.post<Case>(`/api/admin/cases/${caseId}/pause`, { reason });
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to pause case');
    }
  },

  cancelCase: async (caseId: string, reason: string): Promise<Case> => {
    try {
      const response = await apiClient.post<Case>(`/api/admin/cases/${caseId}/cancel`, { reason });
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to cancel case');
    }
  },

  getCaseTimeline: async (caseId: string): Promise<CaseTimelineEntry[]> => {
    try {
      const response = await apiClient.get<CaseTimelineEntry[]>(`/api/admin/cases/${caseId}/timeline`);
      return response.data;
    } catch (error: any) {
      // Mock data
      return [];
    }
  },

  mergeCases: async (data: {
    sourceCaseIds: string[];
    targetCaseId: string;
    reason: string;
  }): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await apiClient.post('/api/admin/cases/merge', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to merge cases');
    }
  },

  bulkAction: async (data: {
    caseIds: string[];
    action: 'assign' | 'status' | 'lock' | 'unlock' | 'pause' | 'resume' | 'cancel';
    reason?: string;
    data?: any;
  }): Promise<{ success: boolean; message: string; count: number }> => {
    try {
      const response = await apiClient.post('/api/admin/cases/bulk-action', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to perform bulk action');
    }
  },

  updateMedicalDataAccess: async (patientId: string, access: Partial<MedicalDataAccess>): Promise<MedicalDataAccess> => {
    try {
      const response = await apiClient.put<MedicalDataAccess>(`/api/admin/patients/${patientId}/medical-access`, access);
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to update medical data access');
    }
  },
};
