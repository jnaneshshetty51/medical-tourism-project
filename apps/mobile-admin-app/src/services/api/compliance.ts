/**
 * Admin App - Compliance & Legal API Service
 */

import apiClient from './client';

export interface ConsentLog {
  id: string;
  patientId: string;
  patientAnonymizedId: string;
  consentType: ConsentType;
  status: 'ACCEPTED' | 'REVOKED' | 'PENDING';
  acceptedAt?: string;
  revokedAt?: string;
  ipAddress?: string;
  userAgent?: string;
  version: string;
  content: string;
  metadata?: Record<string, any>;
}

export type ConsentType = 'MEDICAL_DISCLAIMER' | 'NO_GUARANTEE' | 'DATA_PRIVACY' | 'TERMS_OF_SERVICE' | 'TREATMENT_CONSENT';

export interface MedicalDisclaimer {
  id: string;
  title: string;
  content: string;
  version: string;
  isActive: boolean;
  effectiveDate: string;
  requiredFor: ConsentType[];
  createdAt: string;
  updatedAt: string;
}

export interface NoGuaranteeAcknowledgement {
  id: string;
  patientId: string;
  caseId: string;
  acknowledgedAt: string;
  acknowledgedBy: string;
  version: string;
  content: string;
}

export interface DataPrivacyAcceptance {
  id: string;
  patientId: string;
  acceptedAt: string;
  acceptedBy: string;
  version: string;
  privacyPolicyVersion: string;
  dataSharingConsent: boolean;
  marketingConsent: boolean;
}

export interface Incident {
  id: string;
  type: IncidentType;
  severity: IncidentSeverity;
  status: IncidentStatus;
  title: string;
  description: string;
  caseId?: string;
  patientId?: string;
  hospitalId?: string;
  doctorId?: string;
  reportedBy: string;
  reportedAt: string;
  assignedTo?: string;
  investigationNotes?: InvestigationNote[];
  resolution?: IncidentResolution;
  createdAt: string;
  updatedAt: string;
}

export type IncidentType = 'COMPLICATION' | 'LEGAL_ISSUE' | 'COMPLIANCE_VIOLATION' | 'DATA_BREACH' | 'QUALITY_ISSUE' | 'OTHER';
export type IncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type IncidentStatus = 'REPORTED' | 'INVESTIGATING' | 'RESOLVED' | 'CLOSED' | 'ESCALATED';

export interface InvestigationNote {
  id: string;
  incidentId: string;
  note: string;
  addedBy: string;
  addedAt: string;
  attachments?: string[];
}

export interface IncidentResolution {
  id: string;
  incidentId: string;
  resolutionType: 'RESOLVED' | 'MITIGATED' | 'ACCEPTED_RISK' | 'ESCALATED';
  resolutionDetails: string;
  resolvedBy: string;
  resolvedAt: string;
  followUpRequired: boolean;
  followUpDate?: string;
}

export interface ConsentLogsResponse {
  logs: ConsentLog[];
  total: number;
  page: number;
  limit: number;
}

export interface IncidentsResponse {
  incidents: Incident[];
  total: number;
  page: number;
  limit: number;
}

export interface ComplianceDashboard {
  totalConsents: number;
  pendingConsents: number;
  revokedConsents: number;
  activeDisclaimers: number;
  openIncidents: number;
  criticalIncidents: number;
  resolvedIncidents: number;
}

export const complianceService = {
  getConsentLogs: async (params?: {
    patientId?: string;
    consentType?: ConsentType;
    status?: 'ACCEPTED' | 'REVOKED' | 'PENDING';
    page?: number;
    limit?: number;
  }): Promise<ConsentLogsResponse> => {
    try {
      const response = await apiClient.get<ConsentLogsResponse>('/api/admin/compliance/consents', { params });
      return response.data;
    } catch (error: any) {
      // Mock data
      return {
        logs: [],
        total: 0,
        page: 1,
        limit: 20,
      };
    }
  },

  getMedicalDisclaimers: async (): Promise<MedicalDisclaimer[]> => {
    try {
      const response = await apiClient.get<MedicalDisclaimer[]>('/api/admin/compliance/disclaimers');
      return response.data;
    } catch (error: any) {
      return [];
    }
  },

  getNoGuaranteeAcknowledgements: async (params?: {
    patientId?: string;
    caseId?: string;
  }): Promise<NoGuaranteeAcknowledgement[]> => {
    try {
      const response = await apiClient.get<NoGuaranteeAcknowledgement[]>('/api/admin/compliance/no-guarantee', { params });
      return response.data;
    } catch (error: any) {
      return [];
    }
  },

  getDataPrivacyAcceptances: async (params?: {
    patientId?: string;
  }): Promise<DataPrivacyAcceptance[]> => {
    try {
      const response = await apiClient.get<DataPrivacyAcceptance[]>('/api/admin/compliance/data-privacy', { params });
      return response.data;
    } catch (error: any) {
      return [];
    }
  },

  getIncidents: async (params?: {
    type?: IncidentType;
    severity?: IncidentSeverity;
    status?: IncidentStatus;
    page?: number;
    limit?: number;
  }): Promise<IncidentsResponse> => {
    try {
      const response = await apiClient.get<IncidentsResponse>('/api/admin/compliance/incidents', { params });
      return response.data;
    } catch (error: any) {
      // Mock data
      return {
        incidents: [],
        total: 0,
        page: 1,
        limit: 20,
      };
    }
  },

  getIncidentById: async (id: string): Promise<Incident> => {
    try {
      const response = await apiClient.get<Incident>(`/api/admin/compliance/incidents/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Incident not found');
    }
  },

  createIncident: async (incident: {
    type: IncidentType;
    severity: IncidentSeverity;
    title: string;
    description: string;
    caseId?: string;
    patientId?: string;
    hospitalId?: string;
    doctorId?: string;
  }): Promise<Incident> => {
    try {
      const response = await apiClient.post<Incident>('/api/admin/compliance/incidents', incident);
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to create incident');
    }
  },

  addInvestigationNote: async (incidentId: string, note: string): Promise<InvestigationNote> => {
    try {
      const response = await apiClient.post<InvestigationNote>(`/api/admin/compliance/incidents/${incidentId}/notes`, { note });
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to add investigation note');
    }
  },

  updateIncidentStatus: async (incidentId: string, status: IncidentStatus, notes?: string): Promise<Incident> => {
    try {
      const response = await apiClient.put<Incident>(`/api/admin/compliance/incidents/${incidentId}/status`, { status, notes });
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to update incident status');
    }
  },

  resolveIncident: async (incidentId: string, resolution: {
    resolutionType: IncidentResolution['resolutionType'];
    resolutionDetails: string;
    followUpRequired: boolean;
    followUpDate?: string;
  }): Promise<IncidentResolution> => {
    try {
      const response = await apiClient.post<IncidentResolution>(`/api/admin/compliance/incidents/${incidentId}/resolve`, resolution);
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to resolve incident');
    }
  },

  getComplianceDashboard: async (): Promise<ComplianceDashboard> => {
    try {
      const response = await apiClient.get<ComplianceDashboard>('/api/admin/compliance/dashboard');
      return response.data;
    } catch (error: any) {
      // Mock data
      return {
        totalConsents: 0,
        pendingConsents: 0,
        revokedConsents: 0,
        activeDisclaimers: 0,
        openIncidents: 0,
        criticalIncidents: 0,
        resolvedIncidents: 0,
      };
    }
  },
};
