/**
 * Patient App - Treatments API Service
 */

import { apiClient } from './client';

export interface Treatment {
  id: string;
  name: string;
  category: string;
  description: string;
  procedureOverview: string;
  recoveryTime: string;
  estimatedCost: {
    min: number;
    max: number;
    currency: string;
  };
  hospitalsCount: number;
  imageUrl?: string;
}

export interface TreatmentCategory {
  id: string;
  name: string;
  icon?: string;
}

export interface TreatmentsResponse {
  treatments: Treatment[];
}

export interface TreatmentDetailResponse {
  treatment: Treatment & {
    hospitals: Array<{
      id: string;
      name: string;
      location: string;
      rating: number;
      imageUrl?: string;
    }>;
  };
}

export const treatmentsService = {
  /**
   * Get all treatment categories
   */
  getCategories: async (): Promise<TreatmentCategory[]> => {
    try {
      const response = await apiClient.get<{ categories: TreatmentCategory[] }>('/api/treatments/categories');
      return response.data?.categories || [];
    } catch (error) {
      console.error('Error fetching treatment categories:', error);
      // Return default categories if API fails
      return [
        { id: 'cosmetic', name: 'Cosmetic' },
        { id: 'orthopedic', name: 'Orthopedic' },
        { id: 'cardiac', name: 'Cardiac' },
        { id: 'fertility', name: 'Fertility' },
        { id: 'dental', name: 'Dental' },
        { id: 'oncology', name: 'Oncology' },
      ];
    }
  },

  /**
   * Browse treatments with optional category filter
   */
  browse: async (category?: string): Promise<Treatment[]> => {
    try {
      const params = category ? { category } : {};
      const response = await apiClient.get<TreatmentsResponse>('/api/treatments', { params });
      // Handle both response.data.treatments and response.data structure
      const data = response.data;
      if (data?.treatments) {
        return data.treatments;
      }
      if (Array.isArray(data)) {
        return data;
      }
      return [];
    } catch (error: any) {
      console.error('Error fetching treatments:', error);
      // Return mock data for development/testing when API is not available
      if (
        error?.response?.status === 404 ||
        error?.code === 'NETWORK_ERROR' ||
        error?.code === 'CONNECTION_ERROR' ||
        error?.code === 'TIMEOUT_ERROR'
      ) {
        // Return mock data for development/testing
        const mockTreatments: Treatment[] = [
          {
            id: '1',
            name: 'Cardiac Bypass Surgery',
            category: 'cardiac',
            description: 'A surgical procedure to improve blood flow to the heart',
            procedureOverview: 'Detailed procedure information...',
            recoveryTime: '4-6 weeks',
            estimatedCost: { min: 50000, max: 100000, currency: 'USD' },
            hospitalsCount: 12,
          },
          {
            id: '2',
            name: 'Hip Replacement',
            category: 'orthopedic',
            description: 'Surgical procedure to replace a damaged hip joint',
            procedureOverview: 'Detailed procedure information...',
            recoveryTime: '6-8 weeks',
            estimatedCost: { min: 15000, max: 30000, currency: 'USD' },
            hospitalsCount: 8,
          },
          {
            id: '3',
            name: 'Dental Implants',
            category: 'dental',
            description: 'Replace missing teeth with artificial roots',
            procedureOverview: 'Detailed procedure information...',
            recoveryTime: '2-3 weeks',
            estimatedCost: { min: 3000, max: 6000, currency: 'USD' },
            hospitalsCount: 15,
          },
          {
            id: '4',
            name: 'Rhinoplasty',
            category: 'cosmetic',
            description: 'Nose reshaping surgery for aesthetic or functional purposes',
            procedureOverview: 'Detailed procedure information...',
            recoveryTime: '2-3 weeks',
            estimatedCost: { min: 5000, max: 15000, currency: 'USD' },
            hospitalsCount: 20,
          },
          {
            id: '5',
            name: 'IVF Treatment',
            category: 'fertility',
            description: 'In vitro fertilization to assist with conception',
            procedureOverview: 'Detailed procedure information...',
            recoveryTime: '1-2 weeks',
            estimatedCost: { min: 10000, max: 20000, currency: 'USD' },
            hospitalsCount: 10,
          },
        ];
        
        // Filter by category if provided
        if (category) {
          return mockTreatments.filter(t => t.category === category);
        }
        return mockTreatments;
      }
      throw error;
    }
  },

  /**
   * Get treatment details
   */
  getDetail: async (treatmentId: string): Promise<TreatmentDetailResponse['treatment']> => {
    try {
      const response = await apiClient.get<TreatmentDetailResponse>(`/api/treatments/${treatmentId}`);
      return response.data?.treatment || response.data;
    } catch (error: any) {
      console.error('Error fetching treatment details:', error);
      throw error;
    }
  },
};
