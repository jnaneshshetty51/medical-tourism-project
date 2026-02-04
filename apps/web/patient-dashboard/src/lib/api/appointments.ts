/**
 * Appointments API Service for Patient Dashboard
 */

import { apiClient } from './client';

export interface Appointment {
  id: string;
  title: string;
  description?: string;
  date: string;
  duration?: number;
  type: string;
  status: string;
  meetingLink?: string;
  videoCallProvider?: string;
  case?: {
    assignedTo?: {
      name: string;
    };
    patient?: {
      name: string;
    };
  };
}

export interface AppointmentsResponse {
  appointments: Appointment[];
}

export interface CancelAppointmentRequest {
  reason?: string;
}

export interface RescheduleAppointmentRequest {
  date: string;
  timeSlotId?: string;
  reason?: string;
}

export const appointmentsService = {
  getAll: async (filter?: 'upcoming' | 'past' | 'all'): Promise<AppointmentsResponse> => {
    const params = filter && filter !== 'all' ? { filter } : undefined;
    return apiClient.get<AppointmentsResponse>('/api/patient/appointments', params);
  },

  getById: async (id: string): Promise<Appointment> => {
    return apiClient.get<Appointment>(`/api/patient/appointments/${id}`);
  },

  cancel: async (id: string, data: CancelAppointmentRequest): Promise<Appointment> => {
    return apiClient.post<Appointment>(`/api/patient/appointments/${id}/cancel`, data);
  },

  reschedule: async (id: string, data: RescheduleAppointmentRequest): Promise<Appointment> => {
    return apiClient.post<Appointment>(`/api/patient/appointments/${id}/reschedule`, data);
  },
};
