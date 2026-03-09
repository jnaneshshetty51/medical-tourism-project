/**
 * Hospital App - Escalations API Service
 */

import apiClient from './client';

export type EscalationType = 'PATIENT_ESCALATION' | 'HOSPITAL_ISSUE' | 'DOCTOR_CLARIFICATION' | 'INTERNAL_NOTE';
export type EscalationSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type EscalationStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export interface Escalation {
  id: string;
  type: EscalationType;
  severity: EscalationSeverity;
  status: EscalationStatus;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  createdBy: { id: string; name: string; email: string; role: string };
  assignedTo?: { id: string; name: string; email: string; role: string };
  relatedCaseId?: string;
  relatedPatientId?: string;
  relatedDoctorId?: string;
  slaDeadline?: string;
  slaStatus?: 'ON_TIME' | 'AT_RISK' | 'BREACHED';
  tags?: string[];
  attachments?: Array<{ id: string; url: string; name: string; type: string }>;
  notes?: Array<{ id: string; content: string; createdAt: string; createdBy: { id: string; name: string } }>;
  resolution?: { outcome: string; notes: string; resolvedBy: { id: string; name: string }; resolvedAt: string };
  priority: number;
}

export interface EscalationsResponse {
  escalations: Escalation[];
  total: number;
  unread: number;
}

export interface EscalationFilters {
  type?: EscalationType;
  severity?: EscalationSeverity;
  status?: EscalationStatus;
  search?: string;
}

export const escalationsService = {
  getAll: async (filters?: EscalationFilters): Promise<EscalationsResponse> => {
    const response = await apiClient.get<EscalationsResponse>('/api/hospital/escalations', { params: filters });
    return response.data;
  },

  getById: async (id: string): Promise<Escalation> => {
    const response = await apiClient.get<Escalation>(`/api/hospital/escalations/${id}`);
    return response.data;
  },

  create: async (data: {
    type: EscalationType;
    severity: EscalationSeverity;
    title: string;
    description: string;
    relatedCaseId?: string;
    relatedPatientId?: string;
    relatedDoctorId?: string;
    tags?: string[];
  }): Promise<Escalation> => {
    const response = await apiClient.post<Escalation>('/api/hospital/escalations', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Escalation>): Promise<Escalation> => {
    const response = await apiClient.patch<Escalation>(`/api/hospital/escalations/${id}`, data);
    return response.data;
  },

  addNote: async (id: string, content: string): Promise<Escalation> => {
    const response = await apiClient.post(`/api/hospital/escalations/${id}/notes`, { content });
    return response.data;
  },

  resolve: async (id: string, outcome: string, notes: string): Promise<Escalation> => {
    const response = await apiClient.post(`/api/hospital/escalations/${id}/resolve`, { outcome, notes });
    return response.data;
  },

  assign: async (id: string, userId: string): Promise<Escalation> => {
    const response = await apiClient.post(`/api/hospital/escalations/${id}/assign`, { userId });
    return response.data;
  },
};
