/**
 * Hospital App - Cases API Service
 */

import apiClient from './client';
import { Quote } from './quotes';

export interface HospitalCase {
  id: string;
  status: string;
  treatmentType: string;
  destinationCity: string | null;
  destinationCountry: string | null;
  caseReference: string;
  createdAt: string;
  patient: {
    id: string;
    name: string;
    email?: string;
    country: string | null;
    age?: number;
    gender?: 'M' | 'F' | 'O';
    language?: string;
  };
  chiefComplaint?: string;
  medicalHistory?: string[]; // Added medical history summary
  requestedTreatment?: string;
  reports?: { id: string; name: string; url: string; category: string }[];
  sla?: {
    receivedAt: string;
    deadline: string;
    isFlagged?: boolean;
  };
  quotes: Quote[];
  hospitalAssignments: any[];
  medicalOpinion?: {
    recommendation: string;
    procedureDetails: string;
    expectedStay: string;
    risks: string;
    submittedBy: string;
    submittedAt: string;
    recoveryTimeline?: string; // Added recovery timeline
    attachments?: { name: string; url: string }[]; // Added attachments
  };
  medicalOpinionHistory?: {
    recommendation: string;
    procedureDetails: string;
    expectedStay: string;
    risks: string;
    submittedBy: string;
    submittedAt: string;
    recoveryTimeline?: string;
    attachments?: { name: string; url: string }[];
  }[];
  admissionDetails?: {
    admissionDate?: string;
    surgeryDate?: string;
    preOpDate?: string;
    bedConfirmed: boolean;
    admissionLetter?: { name: string; url: string };
    checklist: { id: string; task: string; completed: boolean }[];
  };
  treatmentProgress?: {
    admissionCompleted: boolean;
    surgeryCompleted: boolean;
    icuTransfer: boolean;
    hasComplications: boolean;
    expectedDischargeDate?: string;
    lastUpdated: string;
  };
  billingDetails?: {
    finalInvoice?: { name: string; url: string; amount: number; date: string };
    estimateAmount: number;
    varianceAmount?: number;
    settlementStatus: 'PENDING' | 'IN_REVIEW' | 'INITIATED' | 'COMPLETED';
    commissionPaid: number;
    settlementReportUrl?: string;
  };
  dischargeDetails?: {
    dischargeSummary?: { name: string; url: string; uploadedAt: string };
    prescriptions?: { name: string; url: string; uploadedAt: string }[];
    followUpInstructions?: { name: string; url: string; uploadedAt: string };
    fitnessToFly?: { name: string; url: string; uploadedAt: string };
    dischargeDate?: string;
    isClosed: boolean;
  };
}

export interface CasesResponse {
  cases: HospitalCase[];
  stats: {
    total: number;
    active: number;
    pendingQuotes: number;
  };
}

export const casesService = {
  /**
   * Get all cases for the hospital
   */
  getAll: async (params?: {
    status?: string;
    search?: string;
    treatmentType?: string;
    country?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<CasesResponse> => {
    const response = await apiClient.get<CasesResponse>('/api/hospital/cases', { params });
    return response.data;
  },

  /**
   * Get case by ID
   */
  getById: async (id: string): Promise<{ case: HospitalCase }> => {
    const response = await apiClient.get<{ case: HospitalCase }>(`/api/hospital/cases/${id}`);
    return response.data;
  },

  /**
   * Update case status
   */
  updateStatus: async (id: string, status: string) => {
    const response = await apiClient.patch(`/api/hospital/cases/${id}/status`, { status });
    return response.data;
  },

  decline: async (id: string, reason?: string) => {
    const response = await apiClient.post(`/api/hospital/cases/${id}/decline`, { reason });
    return response.data;
  },

  /**
   * Accept case assignment
   */
  accept: async (id: string): Promise<{ success: boolean }> => {
    const response = await apiClient.post(`/api/hospital/cases/${id}/accept`);
    return response.data;
  },

  /**
   * Request additional reports
   */
  requestReports: async (id: string, notes: string): Promise<{ success: boolean }> => {
    const response = await apiClient.post(`/api/hospital/cases/${id}/request-reports`, { notes });
    return response.data;
  },

  /**
   * Submit medical opinion
   */
  submitMedicalOpinion: async (id: string, opinion: {
    recommendation: string;
    procedureDetails: string;
    expectedStay: string;
    risks: string;
    submittedBy: string;
  }): Promise<{ success: boolean }> => {
    const response = await apiClient.post(`/api/hospital/cases/${id}/medical-opinion`, opinion);
    return response.data;
  },

  /**
   * Schedule admission
   */
  scheduleAdmission: async (id: string, details: any): Promise<{ success: boolean }> => {
    const response = await apiClient.post(`/api/hospital/cases/${id}/schedule-admission`, details);
    return response.data;
  },

  /**
   * Complete checklist item
   */
  completeChecklistItem: async (id: string, itemId: string): Promise<{ success: boolean }> => {
    const response = await apiClient.patch(`/api/hospital/cases/${id}/checklist/${itemId}/complete`);
    return response.data;
  },

  /**
   * Update treatment status
   */
  updateTreatmentStatus: async (id: string, updates: any): Promise<{ success: boolean }> => {
    const response = await apiClient.patch(`/api/hospital/cases/${id}/treatment-status`, updates);
    return response.data;
  },

  /**
   * Upload final invoice
   */
  uploadInvoice: async (id: string, invoiceData: any): Promise<{ success: boolean }> => {
    const response = await apiClient.post(`/api/hospital/cases/${id}/invoice`, invoiceData);
    return response.data;
  },

  /**
   * Bulk update cases status
   */
  bulkUpdateStatus: async (caseIds: string[], status: string): Promise<{ success: boolean; updated: number }> => {
    const response = await apiClient.patch('/api/hospital/cases/bulk', { caseIds, status });
    return response.data;
  },

  /**
   * Export cases in various formats
   */
  exportCases: async (caseIds: string[], format: 'csv' | 'pdf' | 'excel'): Promise<string> => {
    try {
      const response = await apiClient.post('/api/hospital/cases/export', { caseIds, format });
      return response.data;
    } catch (error: any) {
      console.warn('Error exporting cases, will use client-side export:', error?.message || error);
      throw error;
    }
  },
};
