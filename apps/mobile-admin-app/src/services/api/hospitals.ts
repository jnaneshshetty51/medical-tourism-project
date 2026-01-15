/**
 * Admin App - Hospitals API Service
 */

import apiClient from './client';

export interface Hospital {
  id: string;
  name: string;
  country: string;
  city: string;
  status: HospitalStatus;
  onboardingStatus: OnboardingStatus;
  kycStatus: KYCStatus;
  licenseStatus: VerificationStatus;
  accreditationStatus: VerificationStatus;
  mouStatus: DocumentStatus;
  rateCardStatus: ApprovalStatus;
  goLiveStatus: 'PENDING' | 'APPROVED' | 'LIVE' | 'SUSPENDED';
  createdAt: string;
  updatedAt: string;
}

export type HospitalStatus = 'ACTIVE' | 'SUSPENDED' | 'INACTIVE' | 'PENDING_APPROVAL';
export type OnboardingStatus = 'NOT_STARTED' | 'KYC_PENDING' | 'LICENSE_PENDING' | 'MOU_PENDING' | 'RATE_CARD_PENDING' | 'GO_LIVE_PENDING' | 'COMPLETED';
export type KYCStatus = 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type VerificationStatus = 'NOT_SUBMITTED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
export type DocumentStatus = 'NOT_UPLOADED' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type ApprovalStatus = 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED';

export interface HospitalPerformance {
  hospitalId: string;
  casesReceived: number;
  casesConverted: number;
  conversionRate: number;
  avgResponseTime: number; // in hours
  cancellationRate: number; // percentage
  revenueGenerated: number;
  patientFeedbackScore: number; // 1-5
  totalCases: number;
  completedCases: number;
  cancelledCases: number;
}

export interface HospitalDocument {
  id: string;
  type: 'KYC' | 'LICENSE' | 'ACCREDITATION' | 'MOU' | 'RATE_CARD';
  name: string;
  url: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  uploadedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

export interface TreatmentRestriction {
  treatmentId: string;
  treatmentName: string;
  restricted: boolean;
  reason?: string;
  restrictedAt?: string;
  restrictedBy?: string;
}

export interface SLAPenalty {
  id: string;
  caseId: string;
  penaltyType: 'RESPONSE_TIME' | 'CANCELLATION' | 'QUALITY_ISSUE';
  amount: number;
  reason: string;
  status: 'PENDING' | 'APPLIED' | 'WAIVED';
  createdAt: string;
}

export interface HospitalDetailResponse {
  hospital: Hospital;
  performance: HospitalPerformance;
  documents: HospitalDocument[];
  treatmentRestrictions: TreatmentRestriction[];
  slaPenalties: SLAPenalty[];
}

export interface HospitalsResponse {
  hospitals: Hospital[];
  total: number;
  page: number;
  limit: number;
}

export const hospitalsService = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: HospitalStatus;
    country?: string;
  }): Promise<HospitalsResponse> => {
    try {
      const response = await apiClient.get<HospitalsResponse>('/api/admin/hospitals', { params });
      return response.data;
    } catch (error: any) {
      // Mock data
      return {
        hospitals: [
          {
            id: '1',
            name: 'Apollo Hospitals',
            country: 'India',
            city: 'Chennai',
            status: 'ACTIVE',
            onboardingStatus: 'COMPLETED',
            kycStatus: 'APPROVED',
            licenseStatus: 'VERIFIED',
            accreditationStatus: 'VERIFIED',
            mouStatus: 'APPROVED',
            rateCardStatus: 'APPROVED',
            goLiveStatus: 'LIVE',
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

  getById: async (id: string): Promise<HospitalDetailResponse> => {
    try {
      const response = await apiClient.get<HospitalDetailResponse>(`/api/admin/hospitals/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Hospital not found');
    }
  },

  approveKYC: async (hospitalId: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/kyc/approve`);
    } catch (error: any) {
      throw new Error('Failed to approve KYC');
    }
  },

  rejectKYC: async (hospitalId: string, reason: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/kyc/reject`, { reason });
    } catch (error: any) {
      throw new Error('Failed to reject KYC');
    }
  },

  verifyLicense: async (hospitalId: string, verified: boolean, notes?: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/license/verify`, { verified, notes });
    } catch (error: any) {
      throw new Error('Failed to verify license');
    }
  },

  verifyAccreditation: async (hospitalId: string, verified: boolean, notes?: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/accreditation/verify`, { verified, notes });
    } catch (error: any) {
      throw new Error('Failed to verify accreditation');
    }
  },

  approveMOU: async (hospitalId: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/mou/approve`);
    } catch (error: any) {
      throw new Error('Failed to approve MoU');
    }
  },

  rejectMOU: async (hospitalId: string, reason: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/mou/reject`, { reason });
    } catch (error: any) {
      throw new Error('Failed to reject MoU');
    }
  },

  approveRateCard: async (hospitalId: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/rate-card/approve`);
    } catch (error: any) {
      throw new Error('Failed to approve rate card');
    }
  },

  rejectRateCard: async (hospitalId: string, reason: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/rate-card/reject`, { reason });
    } catch (error: any) {
      throw new Error('Failed to reject rate card');
    }
  },

  approveGoLive: async (hospitalId: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/go-live/approve`);
    } catch (error: any) {
      throw new Error('Failed to approve go-live');
    }
  },

  suspendHospital: async (hospitalId: string, reason: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/suspend`, { reason });
    } catch (error: any) {
      throw new Error('Failed to suspend hospital');
    }
  },

  activateHospital: async (hospitalId: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/activate`);
    } catch (error: any) {
      throw new Error('Failed to activate hospital');
    }
  },

  restrictTreatment: async (hospitalId: string, treatmentId: string, reason: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/treatments/${treatmentId}/restrict`, { reason });
    } catch (error: any) {
      throw new Error('Failed to restrict treatment');
    }
  },

  unrestrictTreatment: async (hospitalId: string, treatmentId: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/hospitals/${hospitalId}/treatments/${treatmentId}/unrestrict`);
    } catch (error: any) {
      throw new Error('Failed to unrestrict treatment');
    }
  },

  tagSLAPenalty: async (hospitalId: string, penalty: {
    caseId: string;
    penaltyType: SLAPenalty['penaltyType'];
    amount: number;
    reason: string;
  }): Promise<SLAPenalty> => {
    try {
      const response = await apiClient.post<SLAPenalty>(`/api/admin/hospitals/${hospitalId}/sla-penalties`, penalty);
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to tag SLA penalty');
    }
  },
};
