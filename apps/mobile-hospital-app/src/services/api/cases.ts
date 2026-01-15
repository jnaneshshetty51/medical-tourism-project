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
    try {
      // Try to fetch from API first
      const response = await apiClient.get<CasesResponse>('/api/hospital/cases', { params });
      if (response?.data) {
        return response.data;
      }
    } catch (error: any) {
      console.warn('Error fetching cases from API, using mock data:', error?.message || error);
      // Fall through to return mock data for development/testing when API is not available
      if (error?.response?.status === 404 || error?.code === 'NETWORK_ERROR' || error?.code === 'CONNECTION_ERROR') {
        // Continue to return mock data below
      } else {
        // For other errors, still return mock data but log the error
        console.error('Unexpected error fetching cases:', error);
      }
    }

    // Mock Data - used when API is unavailable or in development
    return {
      cases: [
        {
          id: '1',
          status: 'CONFIRMED',
          treatmentType: 'Knee Replacement',
          destinationCity: 'Bangkok',
          destinationCountry: 'Thailand',
          caseReference: 'CS-2024-001',
          createdAt: new Date().toISOString(),
          patient: {
            id: 'p1',
            name: 'Sarah Connor',
            email: 'sarah@example.com',
            country: 'USA',
            language: 'English',
            age: 45,
            gender: 'F'
          },
          chiefComplaint: 'Severe chronic pain in right knee, difficulty walking.',
          medicalHistory: ['Hypertension', 'Previous ACL repair (2010)'],
          requestedTreatment: 'Total Knee Replacement (TKR)',
          quotes: [{
            id: 'q1',
            caseId: '1',
            status: 'ACCEPTED',
            procedureName: 'Total Knee Replacement',
            costMin: 12000,
            costMax: 15000,
            currency: 'USD',
            createdAt: new Date().toISOString(),
            case: { id: '1', treatmentType: 'Knee Replacement', patient: { name: 'Sarah Connor' } }
          }],
          hospitalAssignments: [],
          admissionDetails: {
            admissionDate: new Date(Date.now() + 86400000 * 7).toISOString(),
            surgeryDate: new Date(Date.now() + 86400000 * 8).toISOString(),
            preOpDate: new Date(Date.now() + 86400000 * 6).toISOString(),
            bedConfirmed: true,
            admissionLetter: { name: 'Admission_Letter_CS-2024-001.pdf', url: '#' },
            checklist: [
              { id: '1', task: 'Payment Verified', completed: true },
              { id: '2', task: 'Room Assigned', completed: true },
              { id: '3', task: 'Care Team Assigned', completed: false },
              { id: '4', task: 'Pre-op Instructions Sent', completed: false },
            ]
          }
        },
        {
          id: '2',
          status: 'PENDING_ASSIGNMENT',
          treatmentType: 'Heart Bypass',
          destinationCity: 'Mumbai',
          destinationCountry: 'India',
          caseReference: 'CS-2024-002',
          createdAt: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
          patient: {
            id: 'PAT-8821',
            name: 'Anonymized Patient',
            country: 'UK',
            language: 'English',
            age: 62,
            gender: 'M'
          },
          chiefComplaint: 'Shortness of breath, chest pain upon exertion.',
          medicalHistory: ['Type 2 Diabetes', 'Smoker (former)'],
          requestedTreatment: 'Coronary Artery Bypass Grafting (CABG)',
          sla: {
            receivedAt: new Date(Date.now() - 3600000).toISOString(),
            deadline: new Date(Date.now() + 82800000).toISOString(), // 23 hours from now
          },
          quotes: [],
          hospitalAssignments: []
        },
        {
          id: '3',
          status: 'PENDING_ASSIGNMENT',
          treatmentType: 'Dental Implants',
          destinationCity: 'Istanbul',
          destinationCountry: 'Turkey',
          caseReference: 'CS-2024-003',
          createdAt: new Date(Date.now() - 90000000).toISOString(), // 25 hours ago (SLA Flagged)
          patient: {
            id: 'PAT-4432',
            name: 'Anonymized Patient',
            country: 'Germany',
            age: 38,
            gender: 'F'
          },
          chiefComplaint: 'Missing upper molars, bone loss in jaw.',
          requestedTreatment: 'Full Mouth Dental Implants with Bone Graft',
          sla: {
            receivedAt: new Date(Date.now() - 90000000).toISOString(),
            deadline: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago (passed)
            isFlagged: true,
          },
          quotes: [],
          hospitalAssignments: []
        }
      ],
      stats: {
        total: 3,
        active: 1,
        pendingQuotes: 2
      }
    };
  },

  /**
   * Get case by ID
   */
  getById: async (id: string): Promise<{ case: HospitalCase }> => {
    try {
      // Try to fetch from API first
      const response = await apiClient.get<{ case: HospitalCase }>(`/api/hospital/cases/${id}`);
      if (response?.data) {
        return response.data;
      }
    } catch (error: any) {
      console.warn('Error fetching case from API, using mock data:', error?.message || error);
      // Fall through to return mock data for development/testing when API is not available
      if (error?.response?.status === 404 || error?.code === 'NETWORK_ERROR' || error?.code === 'CONNECTION_ERROR') {
        // Continue to return mock data below
      } else {
        // For other errors, still return mock data but log the error
        console.error('Unexpected error fetching case:', error);
      }
    }

    // Mock Data - used when API is unavailable or in development
    return {
      case: {
        id: id,
        status: id === '1' ? 'TREATMENT_ONGOING' : 'NEW_REQUEST',
        treatmentType: 'Knee Replacement',
        destinationCity: 'Bangkok',
        destinationCountry: 'Thailand',
        caseReference: 'CS-2024-001',
        createdAt: new Date().toISOString(),
        patient: {
          id: id === '1' ? 'p1' : 'PAT-8821',
          name: id === '1' ? 'Sarah Connor' : 'Anonymized Patient',
          email: 'sarah@example.com',
          country: 'USA',
          language: 'English',
          age: 45,
          gender: 'F'
        },
        chiefComplaint: 'Severe chronic pain in right knee, difficulty walking.',
        medicalHistory: ['Hypertension', 'Previous ACL repair (2010)'],
        requestedTreatment: 'Total Knee Replacement (TKR)',
        reports: [
          { id: 'r1', name: 'X-Ray Right Knee.pdf', url: '#', category: 'Radiology' },
          { id: 'r2', name: 'Blood Test Results.pdf', url: '#', category: 'Lab' }
        ],
        sla: {
          receivedAt: new Date(Date.now() - 3600000).toISOString(),
          deadline: new Date(Date.now() + 82800000).toISOString(),
        },
        quotes: id === '1' ? [{
          id: 'q1',
          caseId: '1',
          status: 'ACCEPTED',
          procedureName: 'Total Knee Replacement',
          costMin: 12000,
          costMax: 15000,
          currency: 'USD',
          createdAt: new Date().toISOString(),
          case: { id: '1', treatmentType: 'Knee Replacement', patient: { name: 'Sarah Connor' } }
        }] : [],
        hospitalAssignments: [],
        medicalOpinion: id === '1' ? {
          recommendation: 'Recommended for Total Knee Replacement using robotic assistance.',
          procedureDetails: 'Standard TKR with 3 days post-op monitoring.',
          expectedStay: '5-7 days',
          risks: 'Standard surgical risks, slightly elevated due to patient age.',
          submittedBy: 'Dr. Robert Smith',
          submittedAt: new Date(Date.now() - 86400000).toISOString(),
          recoveryTimeline: '2 weeks restricted mobility, 6 weeks full recovery.',
          attachments: [{ name: 'preliminary_assessment.pdf', url: '#' }]
        } : undefined,
        admissionDetails: id === '1' ? {
          admissionDate: new Date(Date.now() + 86400000 * 7).toISOString(),
          surgeryDate: new Date(Date.now() + 86400000 * 8).toISOString(),
          preOpDate: new Date(Date.now() + 86400000 * 6).toISOString(),
          bedConfirmed: true,
          admissionLetter: { name: 'Admission_Letter_CS-2024-001.pdf', url: '#' },
          checklist: [
            { id: '1', task: 'Payment Verified', completed: true },
            { id: '2', task: 'Room Assigned', completed: true },
            { id: '3', task: 'Care Team Assigned', completed: false },
            { id: '4', task: 'Pre-op Instructions Sent', completed: false },
          ]
        } : undefined,
        treatmentProgress: id === '1' ? {
          admissionCompleted: true,
          surgeryCompleted: false,
          icuTransfer: false,
          hasComplications: false,
          expectedDischargeDate: new Date(Date.now() + 86400000 * 12).toISOString(),
          lastUpdated: new Date().toISOString()
        } : undefined,
        billingDetails: id === '1' ? {
          estimateAmount: 12500,
          settlementStatus: 'PENDING',
          commissionPaid: 0,
        } : undefined
      }
    };
  },

  /**
   * Update case status
   */
  updateStatus: async (id: string, status: string) => {
    const response = await apiClient.patch(`/api/hospital/cases/${id}/status`, { status });
    return response.data;
  },

  decline: async (id: string, reason?: string) => {
    // const response = await apiClient.post(`/api/hospital/cases/${id}/decline`, { reason });
    // return response.data;
    console.log(`Case ${id} declined with reason: ${reason}`);
    return { success: true };
  },

  /**
   * Accept case assignment
   */
  accept: async (id: string): Promise<{ success: boolean }> => {
    // const response = await apiClient.post(`/api/hospital/cases/${id}/accept`);
    // return response.data;
    console.log(`Case ${id} accepted`);
    return { success: true };
  },

  /**
   * Request additional reports
   */
  requestReports: async (id: string, notes: string): Promise<{ success: boolean }> => {
    // const response = await apiClient.post(`/api/hospital/cases/${id}/request-reports`, { notes });
    // return response.data;
    console.log(`Additional reports requested for case ${id}: ${notes}`);
    return { success: true };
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
    // const response = await apiClient.post(`/api/hospital/cases/${id}/medical-opinion`, opinion);
    // return response.data;
    console.log(`Medical opinion submitted for case ${id}:`, opinion);
    return { success: true };
  },

  /**
   * Schedule admission
   */
  scheduleAdmission: async (id: string, details: any): Promise<{ success: boolean }> => {
    // const response = await apiClient.post(`/api/hospital/cases/${id}/schedule-admission`, details);
    // return response.data;
    console.log(`Admission scheduled for case ${id}:`, details);
    return { success: true };
  },

  /**
   * Complete checklist item
   */
  completeChecklistItem: async (id: string, itemId: string): Promise<{ success: boolean }> => {
    // const response = await apiClient.patch(`/api/hospital/cases/${id}/checklist/${itemId}/complete`);
    // return response.data;
    console.log(`Checklist item ${itemId} completed for case ${id}`);
    return { success: true };
  },

  /**
   * Update treatment status
   */
  updateTreatmentStatus: async (id: string, updates: any): Promise<{ success: boolean }> => {
    // const response = await apiClient.patch(`/api/hospital/cases/${id}/treatment-status`, updates);
    // return response.data;
    console.log(`Treatment status updated for case ${id}:`, updates);
    return { success: true };
  },

  /**
   * Upload final invoice
   */
  uploadInvoice: async (id: string, invoiceData: any): Promise<{ success: boolean }> => {
    // const response = await apiClient.post(`/api/hospital/cases/${id}/invoice`, invoiceData);
    // return response.data;
    console.log(`Invoice uploaded for case ${id}:`, invoiceData);
    return { success: true };
  },

  /**
   * Bulk update cases status
   */
  bulkUpdateStatus: async (caseIds: string[], status: string): Promise<{ success: boolean; updated: number }> => {
    try {
      const response = await apiClient.patch('/api/hospital/cases/bulk', { caseIds, status });
      return response.data;
    } catch (error: any) {
      console.warn('Error bulk updating cases, using mock response:', error?.message || error);
      return { success: true, updated: caseIds.length };
    }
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
