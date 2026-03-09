/**
 * Doctor App - Appointments API Service
 */

import apiClient from './client';

export interface Appointment {
  id: string;
  caseId: string;
  title: string;
  description?: string;
  date: string;
  duration: number;
  type: string;
  status: string;
  meetingLink?: string;
  videoCallProvider?: string;
  case?: {
    id: string;
    patient: {
      id: string;
      name: string;
      email: string;
    };
  };
}

export interface AppointmentsResponse {
  appointments: Appointment[];
}

export const appointmentsService = {
  /**
   * Get all appointments for the doctor
   */
  getAll: async (params?: {
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<AppointmentsResponse> => {
    const response = await apiClient.get<AppointmentsResponse>('/api/doctor/appointments', {
      params,
    });
    return response.data;
  },

  /**
   * Get appointment by ID
   */
  getById: async (id: string): Promise<{ appointment: Appointment }> => {
    const response = await apiClient.get<{ appointment: Appointment }>(
      `/api/doctor/appointments/${id}`
    );
    return response.data;
  },

  /**
   * Save post-call notes for an appointment
   */
  addPostCallNotes: async (id: string, notes: string): Promise<{ appointment: Appointment }> => {
    const response = await apiClient.patch<{ appointment: Appointment }>(
      `/api/doctor/appointments/${id}`,
      { postCallNotes: notes, status: 'COMPLETED' }
    );
    return response.data;
  },
};
