/**
 * Admin App - Content Management API Service
 */

import apiClient from './client';

export type ContentType = 'TREATMENT' | 'HOSPITAL_PROFILE' | 'DOCTOR_PROFILE' | 'FAQ' | 'DISCLAIMER';
export type ContentStatus = 'DRAFT' | 'REVIEW' | 'APPROVED' | 'PUBLISHED' | 'REJECTED';

export interface ContentItem {
  id: string;
  type: ContentType;
  title: string;
  status: ContentStatus;
  createdBy: string;
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  publishedBy?: string;
  publishedAt?: string;
  rejectionReason?: string;
  version: number;
}

export interface TreatmentPage extends ContentItem {
  type: 'TREATMENT';
  treatmentName: string;
  description: string;
  procedureDetails: string;
  recoveryTime: string;
  successRate?: number;
  images?: string[];
  seoMeta?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
}

export interface HospitalProfile extends ContentItem {
  type: 'HOSPITAL_PROFILE';
  hospitalId: string;
  hospitalName: string;
  overview: string;
  specialties: string[];
  facilities: string[];
  images?: string[];
  location: {
    address: string;
    city: string;
    country: string;
    coordinates?: { lat: number; lng: number };
  };
  seoMeta?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
}

export interface DoctorProfile extends ContentItem {
  type: 'DOCTOR_PROFILE';
  doctorId: string;
  doctorName: string;
  specialization: string;
  qualifications: string[];
  experience: number;
  bio: string;
  languages: string[];
  image?: string;
  seoMeta?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
}

export interface FAQ extends ContentItem {
  type: 'FAQ';
  question: string;
  answer: string;
  category: string;
  order: number;
  isPublished: boolean;
}

export interface Disclaimer extends ContentItem {
  type: 'DISCLAIMER';
  title: string;
  content: string;
  category: 'MEDICAL' | 'LEGAL' | 'PRIVACY' | 'TERMS' | 'GENERAL';
  isActive: boolean;
  effectiveDate?: string;
}

export type Content = TreatmentPage | HospitalProfile | DoctorProfile | FAQ | Disclaimer;

export interface ContentListResponse {
  items: ContentItem[];
  total: number;
  page: number;
  limit: number;
}

export interface ContentDetailResponse {
  content: Content;
  history: ContentHistoryEntry[];
}

export interface ContentHistoryEntry {
  id: string;
  action: 'CREATED' | 'SUBMITTED' | 'REVIEWED' | 'APPROVED' | 'REJECTED' | 'PUBLISHED' | 'UPDATED';
  performedBy: string;
  timestamp: string;
  notes?: string;
}

export const contentService = {
  getAll: async (params?: {
    type?: ContentType;
    status?: ContentStatus;
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<ContentListResponse> => {
    try {
      const response = await apiClient.get<ContentListResponse>('/api/admin/content', { params });
      return response.data;
    } catch (error: any) {
      // Mock data
      return {
        items: [
          {
            id: '1',
            type: 'TREATMENT',
            title: 'Cardiac Surgery',
            status: 'REVIEW',
            createdBy: 'hospital@example.com',
            createdAt: new Date().toISOString(),
            version: 1,
          },
        ],
        total: 1,
        page: 1,
        limit: 20,
      };
    }
  },

  getById: async (id: string, type: ContentType): Promise<ContentDetailResponse> => {
    try {
      const response = await apiClient.get<ContentDetailResponse>(`/api/admin/content/${type}/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Content not found');
    }
  },

  submitForReview: async (id: string, type: ContentType): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/content/${type}/${id}/submit`);
    } catch (error: any) {
      throw new Error('Failed to submit for review');
    }
  },

  approve: async (id: string, type: ContentType, notes?: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/content/${type}/${id}/approve`, { notes });
    } catch (error: any) {
      throw new Error('Failed to approve content');
    }
  },

  reject: async (id: string, type: ContentType, reason: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/content/${type}/${id}/reject`, { reason });
    } catch (error: any) {
      throw new Error('Failed to reject content');
    }
  },

  publish: async (id: string, type: ContentType): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/content/${type}/${id}/publish`);
    } catch (error: any) {
      throw new Error('Failed to publish content');
    }
  },

  unpublish: async (id: string, type: ContentType): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/content/${type}/${id}/unpublish`);
    } catch (error: any) {
      throw new Error('Failed to unpublish content');
    }
  },
};
