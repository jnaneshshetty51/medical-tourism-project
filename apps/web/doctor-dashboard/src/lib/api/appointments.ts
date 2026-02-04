/**
 * Appointments API Service for Doctor Dashboard
 */

import { apiClient } from './client';

export interface Appointment {
  id: string;
  title: string;
  date: string;
  time: string;
  status: string;
  type: string;
  case: {
    id: string;
    treatmentType?: string;
    patient: {
      name: string;
    };
  };
  meetingLink?: string;
}

export interface AppointmentsResponse {
  appointments: Appointment[];
}

export const appointmentsService = {
  getAll: async (params?: {
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<AppointmentsResponse> => {
    return apiClient.get<AppointmentsResponse>('/api/doctor/appointments', params);
  },
};
