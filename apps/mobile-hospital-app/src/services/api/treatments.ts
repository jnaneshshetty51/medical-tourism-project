/**
 * Hospital App - Treatments API Service
 */

import apiClient from './client';

export interface Treatment {
  id: string;
  name: string;
  category: string;
  description?: string;
  imageUrl?: string;
  priceRange?: {
    min: number;
    max: number;
    currency: string;
  };
  duration?: string;
  recoveryTime?: string;
  specialties?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface TreatmentsResponse {
  treatments: Treatment[];
  total?: number;
  categories?: string[];
}

export const treatmentsService = {
  /**
   * Browse treatments with optional category filter
   */
  browse: async (category?: string): Promise<TreatmentsResponse> => {
    try {
      const params = category ? { category } : {};
      const response = await apiClient.get<TreatmentsResponse>('/api/treatments', { params });
      // Handle both response.data.treatments and response.data structure
      const data = response.data;
      if (data?.treatments) {
        return data;
      }
      // If response.data is directly the treatments array
      if (Array.isArray(data)) {
        return { treatments: data };
      }
      // Fallback to empty array
      return { treatments: [] };
    } catch (error: any) {
      console.error('Error fetching treatments:', error);
      throw error;
    }
  },

  /**
   * Get a single treatment by ID
   */
  getById: async (id: string): Promise<Treatment> => {
    try {
      const response = await apiClient.get<{ treatment: Treatment }>(`/api/treatments/${id}`);
      return response.data.treatment || (response.data as unknown as Treatment);
    } catch (error: any) {
      console.error('Error fetching treatment:', error);
      throw error;
    }
  },

  /**
   * Get treatment categories
   */
  getCategories: async (): Promise<string[]> => {
    try {
      const response = await apiClient.get<{ categories: string[] }>('/api/treatments/categories');
      return response.data.categories || [];
    } catch (error: any) {
      console.error('Error fetching treatment categories:', error);
      throw error;
    }
  },
};
