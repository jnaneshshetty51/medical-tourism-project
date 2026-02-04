/**
 * Appointments API Service
 */

import { apiClient } from './client';

export interface Appointment {
  id: string;
  caseId: string;
  date: string;
  time: string;
  status: string;
  type?: string;
  case: {
    id: string;
    treatmentType?: string;
    patient: {
      name: string;
      email: string;
    };
  };
}

export interface AppointmentsResponse {
  appointments: Appointment[];
  total: number;
  page: number;
  limit: number;
}

export const appointmentsService = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<AppointmentsResponse> => {
    return apiClient.get<AppointmentsResponse>('/api/hospital/appointments', params);
  },

  getById: async (id: string): Promise<Appointment> => {
    return apiClient.get<Appointment>(`/api/hospital/appointments/${id}`);
  },
};
