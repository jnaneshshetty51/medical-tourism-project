/**
 * Admin App - Doctors API Service
 */

import apiClient from './client';

export interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  specialization: string;
  credentials: string[];
  licenseNumber: string;
  licenseStatus: LicenseStatus;
  hospitalId: string;
  hospitalName: string;
  status: DoctorStatus;
  createdAt: string;
  updatedAt: string;
}

export type DoctorStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type LicenseStatus = 'VERIFIED' | 'PENDING' | 'REJECTED' | 'EXPIRED';

export interface DoctorPerformance {
  doctorId: string;
  opinionsSubmitted: number;
  avgResponseTime: number; // in hours
  revisionRate: number; // percentage
  totalCases: number;
  completedCases: number;
  pendingCases: number;
  averageRating: number; // 1-5
}

export interface DoctorCredential {
  id: string;
  type: 'DEGREE' | 'CERTIFICATION' | 'LICENSE' | 'OTHER';
  name: string;
  issuingOrganization: string;
  issueDate: string;
  expiryDate?: string;
  documentUrl?: string;
  verified: boolean;
}

export interface OpinionScopeRestriction {
  id: string;
  caseType?: string;
  treatmentType?: string;
  reason: string;
  restrictedAt: string;
  restrictedBy: string;
}

export interface DoctorDetailResponse {
  doctor: Doctor;
  performance: DoctorPerformance;
  credentials: DoctorCredential[];
  opinionScopeRestrictions: OpinionScopeRestriction[];
}

export interface DoctorsResponse {
  doctors: Doctor[];
  total: number;
  page: number;
  limit: number;
}

export const doctorsService = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: DoctorStatus;
    hospitalId?: string;
    specialization?: string;
  }): Promise<DoctorsResponse> => {
    try {
      const response = await apiClient.get<DoctorsResponse>('/api/admin/doctors', { params });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching doctors:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch doctors');
    }
  },

  getById: async (id: string): Promise<DoctorDetailResponse> => {
    try {
      const response = await apiClient.get<DoctorDetailResponse>(`/api/admin/doctors/${id}`);
      return response.data;
    } catch (error: any) {
      console.error('Error fetching doctor:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch doctor');
    }
  },

  activateDoctor: async (id: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/doctors/${id}/activate`);
    } catch (error: any) {
      console.error('Error activating doctor:', error);
      throw new Error(error.response?.data?.message || 'Failed to activate doctor');
    }
  },

  deactivateDoctor: async (id: string, reason?: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/doctors/${id}/deactivate`, { reason });
    } catch (error: any) {
      console.error('Error deactivating doctor:', error);
      throw new Error(error.response?.data?.message || 'Failed to deactivate doctor');
    }
  },

  restrictOpinionScope: async (
    id: string,
    restriction: {
      caseType?: string;
      treatmentType?: string;
      reason: string;
    }
  ): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/doctors/${id}/restrict-opinion-scope`, restriction);
    } catch (error: any) {
      console.error('Error restricting opinion scope:', error);
      throw new Error(error.response?.data?.message || 'Failed to restrict opinion scope');
    }
  },

  removeOpinionScopeRestriction: async (id: string, restrictionId: string): Promise<void> => {
    try {
      await apiClient.delete(`/api/admin/doctors/${id}/restrict-opinion-scope/${restrictionId}`);
    } catch (error: any) {
      console.error('Error removing opinion scope restriction:', error);
      throw new Error(error.response?.data?.message || 'Failed to remove restriction');
    }
  },

  verifyLicense: async (id: string): Promise<void> => {
    try {
      await apiClient.post(`/api/admin/doctors/${id}/verify-license`);
    } catch (error: any) {
      console.error('Error verifying license:', error);
      throw new Error(error.response?.data?.message || 'Failed to verify license');
    }
  },

  create: async (data: {
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    hospitalId: string;
    specialization: string;
    subSpecialty?: string;
    medicalDegree: string;
    university?: string;
    graduationYear?: number;
    licenseNumber?: string;
    yearsExperience?: number;
    title?: string;
    photoUrl?: string;
    bio?: string;
    consultationFee?: number;
    maxCasesPerMonth?: number;
    isFeatured?: boolean;
    password?: string;
  }): Promise<Doctor> => {
    try {
      const response = await apiClient.post<{ doctor: any }>('/api/admin/doctors', data);
      // Transform response to match Doctor interface
      const doctor = response.data.doctor;
      const nameParts = doctor.name.split(' ');
      return {
        id: doctor.id,
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        email: doctor.email || '',
        phone: doctor.phone,
        specialization: doctor.specialization,
        credentials: [],
        licenseNumber: doctor.licenseNumber || '',
        licenseStatus: 'PENDING',
        hospitalId: doctor.hospitalId,
        hospitalName: '', // Will be populated from detail
        status: doctor.isActive ? 'ACTIVE' : 'INACTIVE',
        createdAt: doctor.createdAt,
        updatedAt: doctor.updatedAt,
      };
    } catch (error: any) {
      console.error('Error creating doctor:', error);
      throw new Error(error.response?.data?.error || 'Failed to create doctor');
    }
  },

  update: async (
    id: string,
    data: {
      firstName?: string;
      lastName?: string;
      email?: string;
      phone?: string;
      hospitalId?: string;
      specialization?: string;
      subSpecialty?: string;
      medicalDegree?: string;
      university?: string;
      graduationYear?: number;
      licenseNumber?: string;
      yearsExperience?: number;
      title?: string;
      photoUrl?: string;
      bio?: string;
      consultationFee?: number;
      maxCasesPerMonth?: number;
      isFeatured?: boolean;
      isActive?: boolean;
    }
  ): Promise<Doctor> => {
    try {
      const response = await apiClient.patch<{ doctor: any }>(`/api/admin/doctors/${id}`, data);
      // Transform response to match Doctor interface
      const doctor = response.data.doctor;
      const nameParts = doctor.name.split(' ');
      return {
        id: doctor.id,
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        email: doctor.email || '',
        phone: doctor.phone,
        specialization: doctor.specialization,
        credentials: [],
        licenseNumber: doctor.licenseNumber || '',
        licenseStatus: 'PENDING',
        hospitalId: doctor.hospitalId,
        hospitalName: '', // Will be populated from detail
        status: doctor.isActive ? 'ACTIVE' : 'INACTIVE',
        createdAt: doctor.createdAt,
        updatedAt: doctor.updatedAt,
      };
    } catch (error: any) {
      console.error('Error updating doctor:', error);
      throw new Error(error.response?.data?.error || 'Failed to update doctor');
    }
  },
};
