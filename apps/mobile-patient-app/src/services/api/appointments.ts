/**
 * Patient App - Appointments API Service
 */

import apiClient from './client';

export interface Appointment {
  id: string;
  caseId: string;
  date: string;
  time: string;
  status: string;
  type?: string;
  location?: string;
  notes?: string;
  doctor?: {
    id: string;
    name: string;
    specialization?: string;
  };
  hospital?: {
    id: string;
    name: string;
    address?: string;
  };
  createdAt: string;
}

export interface AppointmentsResponse {
  appointments: Appointment[];
}

export interface AvailableSlot {
  date: string;
  time: string;
  doctorId?: string;
  doctorName?: string;
}

export interface AvailableSlotsResponse {
  slots: AvailableSlot[];
}

export const appointmentsService = {
  /**
   * Get all appointments
   */
  getAll: async (params?: {
    filter?: 'upcoming' | 'past' | 'all';
  }): Promise<AppointmentsResponse> => {
    const response = await apiClient.get<AppointmentsResponse>('/api/patient/appointments', { params });
    return response.data;
  },

  /**
   * Get appointment by ID
   */
  getById: async (id: string): Promise<{ appointment: Appointment }> => {
    const response = await apiClient.get<{ appointment: Appointment }>(`/api/patient/appointments/${id}`);
    return response.data;
  },

  /**
   * Request new appointment
   */
  create: async (data: {
    caseId: string;
    date: string;
    time: string;
    type?: string;
    notes?: string;
    doctorId?: string;
  }) => {
    const response = await apiClient.post('/api/patient/appointments', data);
    return response.data;
  },

  /**
   * Reschedule appointment
   */
  reschedule: async (id: string, data: {
    date: string;
    time: string;
    reason?: string;
  }) => {
    const response = await apiClient.post(`/api/patient/appointments/${id}/reschedule`, data);
    return response.data;
  },

  /**
   * Cancel appointment
   */
  cancel: async (id: string, data?: { reason?: string }) => {
    const response = await apiClient.post(`/api/patient/appointments/${id}/cancel`, data || {});
    return response.data;
  },

  /**
   * Get available slots
   */
  getAvailableSlots: async (params?: {
    caseId?: string;
    date?: string;
    doctorId?: string;
  }): Promise<AvailableSlotsResponse> => {
    const response = await apiClient.get<AvailableSlotsResponse>('/api/patient/appointments/available-slots', { params });
    return response.data;
  },
};
