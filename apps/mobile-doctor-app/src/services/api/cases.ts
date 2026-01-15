/**
 * Doctor App - Cases API Service
 */

import apiClient from './client';

export interface Case {
  id: string;
  assignmentId: string;
  role: string;
  assignmentStatus: string;
  assignedAt: string;
  status: string;
  treatmentType: string;
  referenceNumber: string;
  createdAt: string;
  updatedAt: string;
  slaDeadline?: string; // SLA deadline for response
  patient: {
    name: string;
    country: string | null;
    anonymizedId?: string; // For display instead of name
  };
}

export interface CasesResponse {
  cases: Case[];
}

export interface CaseDocument {
  id: string;
  name: string;
  fileName: string;
  url: string;
  fileUrl: string;
  type: string;
  mimeType: string;
  size?: number;
  uploadedAt?: string;
}

export interface CaseDetail {
  id: string;
  status: string;
  treatmentType: string;
  referenceNumber: string;
  medicalInfo: any;
  chiefComplaint?: string; // Primary symptoms/concerns
  medicalHistory?: string; // Medical history summary
  requestedProcedure?: string; // Specific procedure requested
  documents: CaseDocument[];
  patient: {
    name: string;
    email: string;
    phone: string | null;
    country: string | null;
    image: string | null;
    age?: number; // Patient age
    gender?: string; // Patient gender
    anonymizedId?: string; // For display instead of name
  };
  isConsultationPaid: boolean;
  hospitalAssignmentStatus: string;
  hospitalMedicalInfo: {
    opinion: string | null;
    plan: string | null;
  };
  assignment: {
    role: string;
    status: string;
    notes: string | null;
    assignedAt: string;
  };
  slaDeadline?: string; // SLA deadline
  moderationNotes?: string | null; // Admin feedback for revisions
  carePlan?: any; // Treatment timeline and progress
  journeyMilestones?: any[]; // Specific milestones
  unifiedTimeline: any[];
}

export interface CaseDetailResponse {
  case: CaseDetail;
}

export interface SubmitOpinionRequest {
  medicalOpinion?: string;
  treatmentPlan?: string;
  alternativeTreatments?: string;
  hospitalStay?: { value: number; unit: string };
  recoveryTimeline?: { value: number; unit: string };
  risksComplications?: string;
  preOpRequirements?: string;
  remarksToCareTeam?: string;
  clarificationNote?: string;
  supportingDocuments?: any[];
  followUpRecommendations?: string;
  followUpTimeline?: string;
  postOpNotes?: string;
}

export interface SubmitOpinionResponse {
  success: boolean;
  assignment: any;
}

export const casesService = {
  /**
   * Get all cases assigned to the doctor
   */
  getAll: async (): Promise<CasesResponse> => {
    const response = await apiClient.get<CasesResponse>('/api/doctor/cases');
    return response.data;
  },

  /**
   * Get case details
   */
  getById: async (caseId: string): Promise<CaseDetailResponse> => {
    const response = await apiClient.get<CaseDetailResponse>(`/api/doctor/cases/${caseId}`);
    return response.data;
  },

  /**
   * Submit medical opinion and treatment plan
   */
  submitOpinion: async (
    caseId: string,
    data: SubmitOpinionRequest
  ): Promise<SubmitOpinionResponse> => {
    const response = await apiClient.post<SubmitOpinionResponse>(
      `/api/doctor/cases/${caseId}`,
      data
    );
    return response.data;
  },
};
