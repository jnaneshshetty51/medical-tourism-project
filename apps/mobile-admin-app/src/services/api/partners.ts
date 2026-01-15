/**
 * Admin App - Partners API Service
 */

import apiClient from './client';

export interface Partner {
  id: string;
  name: string;
  type: PartnerType;
  country: string;
  city: string;
  status: PartnerStatus;
  onboardingStatus: OnboardingStatus;
  kycStatus: KYCStatus;
  licenseStatus: VerificationStatus;
  accreditationStatus: VerificationStatus;
  mouStatus: DocumentStatus;
  rateCardStatus: ApprovalStatus;
  goLiveStatus: 'PENDING' | 'APPROVED' | 'LIVE' | 'SUSPENDED';
  contactEmail: string;
  contactPhone: string;
  createdAt: string;
  updatedAt: string;
}

export type PartnerType = 'TRAVEL' | 'INSURANCE' | 'LOGISTICS' | 'MARKETING' | 'OTHER';
export type PartnerStatus = 'ACTIVE' | 'SUSPENDED' | 'INACTIVE' | 'PENDING_APPROVAL';
export type OnboardingStatus = 'NOT_STARTED' | 'KYC_PENDING' | 'LICENSE_PENDING' | 'MOU_PENDING' | 'RATE_CARD_PENDING' | 'GO_LIVE_PENDING' | 'COMPLETED';
export type KYCStatus = 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type VerificationStatus = 'NOT_SUBMITTED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
export type DocumentStatus = 'NOT_UPLOADED' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type ApprovalStatus = 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED';

export interface PartnerDocument {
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

export interface PartnerDetailResponse {
  partner: Partner;
  documents: PartnerDocument[];
}

export interface PartnersResponse {
  partners: Partner[];
  total: number;
  page: number;
  limit: number;
}

export const partnersService = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: PartnerStatus;
    type?: PartnerType;
    country?: string;
  }): Promise<PartnersResponse> => {
    try {
      const response = await apiClient.get<PartnersResponse>('/api/admin/partners', { params });
      return response.data;
    } catch (error: any) {
      // Mock data for development
      return {
        partners: [
          {
            id: '1',
            name: 'Travel Partner ABC',
            type: 'TRAVEL',
            country: 'India',
            city: 'Mumbai',
            status: 'PENDING_APPROVAL',
            onboardingStatus: 'KYC_PENDING',
            kycStatus: 'PENDING',
            licenseStatus: 'NOT_SUBMITTED',
            accreditationStatus: 'NOT_SUBMITTED',
            mouStatus: 'NOT_UPLOADED',
            rateCardStatus: 'NOT_SUBMITTED',
            goLiveStatus: 'PENDING',
            contactEmail: 'contact@travelpartner.com',
            contactPhone: '+91 1234567890',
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

  getById: async (id: string): Promise<PartnerDetailResponse> => {
    try {
      const response = await apiClient.get<PartnerDetailResponse>(`/api/admin/partners/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Partner not found');
    }
  },

  approveKYC: async (partnerId: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/partners/${partnerId}/kyc/approve`);
    } catch (error: any) {
      throw new Error('Failed to approve KYC');
    }
  },

  rejectKYC: async (partnerId: string, reason: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/partners/${partnerId}/kyc/reject`, { reason });
    } catch (error: any) {
      throw new Error('Failed to reject KYC');
    }
  },

  verifyLicense: async (partnerId: string, verified: boolean, notes?: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/partners/${partnerId}/license/verify`, { verified, notes });
    } catch (error: any) {
      throw new Error('Failed to verify license');
    }
  },

  verifyAccreditation: async (partnerId: string, verified: boolean, notes?: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/partners/${partnerId}/accreditation/verify`, { verified, notes });
    } catch (error: any) {
      throw new Error('Failed to verify accreditation');
    }
  },

  approveMOU: async (partnerId: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/partners/${partnerId}/mou/approve`);
    } catch (error: any) {
      throw new Error('Failed to approve MoU');
    }
  },

  rejectMOU: async (partnerId: string, reason: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/partners/${partnerId}/mou/reject`, { reason });
    } catch (error: any) {
      throw new Error('Failed to reject MoU');
    }
  },

  approveRateCard: async (partnerId: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/partners/${partnerId}/rate-card/approve`);
    } catch (error: any) {
      throw new Error('Failed to approve rate card');
    }
  },

  rejectRateCard: async (partnerId: string, reason: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/partners/${partnerId}/rate-card/reject`, { reason });
    } catch (error: any) {
      throw new Error('Failed to reject rate card');
    }
  },

  approveGoLive: async (partnerId: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/partners/${partnerId}/go-live/approve`);
    } catch (error: any) {
      throw new Error('Failed to approve go-live');
    }
  },

  suspendPartner: async (partnerId: string, reason: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/partners/${partnerId}/suspend`, { reason });
    } catch (error: any) {
      throw new Error('Failed to suspend partner');
    }
  },

  activatePartner: async (partnerId: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/partners/${partnerId}/activate`);
    } catch (error: any) {
      throw new Error('Failed to activate partner');
    }
  },
};
