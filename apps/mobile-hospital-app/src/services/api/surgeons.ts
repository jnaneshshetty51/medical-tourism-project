/**
 * Hospital App - Surgeons API Service
 */

import apiClient from './client';

export interface Surgeon {
  id: string;
  name: string;
  specialization: string;
  qualifications: string | null;
  experience: number | null;
  email: string | null;
  phone: string | null;
  isActive: boolean;
  languages: string[];
  workingDays: string[];
}

export interface SurgeonsResponse {
  surgeons: Surgeon[];
}

export interface SurgeonMetrics {
  totalBookings: number;
  activeBookings: number;
  completedBookings: number;
  availableSlots: number;
  satisfactionRating: number | null;
  recentBookings: Array<{
    id: string;
    createdAt: string;
    treatmentType: string;
    bookingReference: string;
  }>;
}

export const surgeonsService = {
  /**
   * Get all surgeons
   */
  getAll: async (params?: {
    specialization?: string;
    isActive?: boolean;
  }): Promise<SurgeonsResponse> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<SurgeonsResponse>('/api/hospital/surgeons', { params });
    // return response.data;

    // Returning mock data for development
    return {
      surgeons: [
        {
          id: 's1',
          name: 'Dr. James Wilson',
          specialization: 'Cardiac Surgery',
          qualifications: 'MD, FACS',
          experience: 15,
          email: 'j.wilson@hospital.com',
          phone: '+1 234 567 8901',
          isActive: true,
          languages: ['English', 'Spanish'],
          workingDays: ['Monday', 'Wednesday', 'Friday'],
        },
        {
          id: 's2',
          name: 'Dr. Elena Rodriguez',
          specialization: 'Orthopedics',
          qualifications: 'MD, FAAOS',
          experience: 10,
          email: 'e.rodriguez@hospital.com',
          phone: '+1 234 567 8903',
          isActive: true,
          languages: ['English', 'Portuguese'],
          workingDays: ['Tuesday', 'Thursday', 'Saturday'],
        },
        {
          id: 's3',
          name: 'Dr. Sarah Smith',
          specialization: 'Neurology',
          qualifications: 'MD, PhD',
          experience: 12,
          email: 's.smith@hospital.com',
          phone: '+1 234 567 8902',
          isActive: true,
          languages: ['English', 'French'],
          workingDays: ['Monday', 'Tuesday', 'Wednesday'],
        },
      ],
    };
  },

  /**
   * Get surgeon by ID
   */
  getById: async (id: string): Promise<{ surgeon: Surgeon }> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<{ surgeon: Surgeon }>(`/api/hospital/surgeons/${id}`);
    // return response.data;

    // Returning mock data for development
    return {
      surgeon: {
        id,
        name: 'Dr. James Wilson',
        specialization: id.includes('2') ? 'Orthopedics' : 'Cardiac Surgery',
        qualifications: 'MD, FACS',
        experience: 15,
        email: 'j.wilson@hospital.com',
        phone: '+1 234 567 8901',
        isActive: true,
        languages: ['English', 'Spanish'],
        workingDays: ['Monday', 'Wednesday', 'Friday'],
      },
    };
  },

  /**
   * Create new surgeon
   */
  create: async (data: {
    name: string;
    specialization: string;
    qualifications?: string;
    experience?: number;
    email?: string;
    phone?: string;
    licenseNumber?: string;
    bio?: string;
    languages?: string[];
    workingDays?: string[];
    workingHours?: any;
  }): Promise<{ surgeon: Surgeon }> => {
    const response = await apiClient.post<{ surgeon: Surgeon }>('/api/hospital/surgeons', data);
    return response.data;
  },

  /**
   * Update surgeon
   */
  update: async (id: string, data: {
    name?: string;
    specialization?: string;
    qualifications?: string;
    experience?: number;
    email?: string;
    phone?: string;
    licenseNumber?: string;
    bio?: string;
    languages?: string[];
    workingDays?: string[];
    workingHours?: any;
    isActive?: boolean;
  }): Promise<{ surgeon: Surgeon }> => {
    const response = await apiClient.put<{ surgeon: Surgeon }>(`/api/hospital/surgeons/${id}`, data);
    return response.data;
  },

  /**
   * Get surgeon performance metrics
   */
  getMetrics: async (id: string): Promise<SurgeonMetrics> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<SurgeonMetrics>(`/api/hospital/surgeons/${id}/metrics`);
    // return response.data;

    // Returning mock data for development
    return {
      totalBookings: 156,
      activeBookings: 8,
      completedBookings: 148,
      availableSlots: 12,
      satisfactionRating: 4.9,
      recentBookings: [
        {
          id: 'b1',
          createdAt: '2023-11-20T10:00:00Z',
          treatmentType: 'Heart Bypass Surgery',
          bookingReference: 'BK-7721',
        },
        {
          id: 'b2',
          createdAt: '2023-11-19T14:30:00Z',
          treatmentType: 'Valve Replacement',
          bookingReference: 'BK-6652',
        },
      ],
    };
  },
};
