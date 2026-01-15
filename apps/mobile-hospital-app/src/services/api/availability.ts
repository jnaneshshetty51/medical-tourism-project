/**
 * Hospital App - Availability API Service
 */

import apiClient from './client';

export interface Availability {
  id: string;
  resourceType: string;
  date: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  surgeon: {
    id: string;
    name: string;
    specialization: string;
  } | null;
}

export interface AvailabilityResponse {
  availabilities: Availability[];
}

export const availabilityService = {
  /**
   * Get all availability
   */
  getAll: async (params?: {
    resourceType?: string;
    surgeonId?: string;
    doctorId?: string;
    startDate?: string;
    endDate?: string;
    isAvailable?: boolean;
  }): Promise<AvailabilityResponse> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<AvailabilityResponse>('/api/hospital/availability', { params });
    // return response.data;

    // Returning mock data for development
    return {
      availabilities: [
        {
          id: 'av1',
          resourceType: 'OT',
          date: '2023-11-21',
          startTime: '08:00',
          endTime: '12:00',
          isAvailable: false,
          surgeon: {
            id: 's1',
            name: 'Dr. James Wilson',
            specialization: 'Cardiac Surgery',
          },
        },
        {
          id: 'av2',
          resourceType: 'OT',
          date: '2023-11-21',
          startTime: '13:00',
          endTime: '17:00',
          isAvailable: true,
          surgeon: null,
        },
        {
          id: 'av3',
          resourceType: 'CONSULTATION_ROOM',
          date: '2023-11-21',
          startTime: '09:00',
          endTime: '13:00',
          isAvailable: true,
          surgeon: null,
        },
        {
          id: 'av4',
          resourceType: 'OT',
          date: '2023-11-22',
          startTime: '09:00',
          endTime: '13:00',
          isAvailable: true,
          surgeon: null,
        },
      ],
    };
  },

  /**
   * Create availability
   */
  create: async (data: {
    resourceType: string;
    date: string;
    startTime: string;
    endTime: string;
    surgeonId?: string;
    doctorId?: string;
    isAvailable?: boolean;
  }) => {
    const response = await apiClient.post('/api/hospital/availability', data);
    return response.data;
  },

  /**
   * Update availability
   */
  update: async (id: string, data: {
    resourceType?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    surgeonId?: string;
    doctorId?: string;
    isAvailable?: boolean;
  }) => {
    const response = await apiClient.put(`/api/hospital/availability/${id}`, data);
    return response.data;
  },

  /**
   * Delete availability
   */
  delete: async (id: string) => {
    const response = await apiClient.delete(`/api/hospital/availability/${id}`);
    return response.data;
  },

  /**
   * Bulk create availability
   */
  bulkCreate: async (data: {
    resourceType: string;
    dates: string[];
    startTime: string;
    endTime: string;
    surgeonId?: string;
    doctorId?: string;
    isAvailable?: boolean;
  }) => {
    const response = await apiClient.post('/api/hospital/availability/bulk', data);
    return response.data;
  },
};
