/**
 * Hospital App - Appointments API Service
 */

import apiClient from './client';

export interface Appointment {
  id: string;
  title: string;
  description: string | null;
  date: string;
  duration: number;
  type: string;
  status: string;
  meetingLink: string | null;
  case: {
    id: string;
    treatmentType: string;
    patient: {
      id: string;
      name: string;
      email: string;
      phone: string | null;
    };
  };
}

export interface AppointmentsResponse {
  appointments: Appointment[];
  stats: {
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
}

export interface AppointmentDetail extends Appointment {
  timeSlot?: {
    id: string;
    startTime: string;
    endTime: string;
  } | null;
  cancelledAt?: string | null;
  cancelledBy?: string | null;
  cancellationReason?: string | null;
  completedAt?: string | null;
  preAppointmentNotes?: string | null;
  postAppointmentNotes?: string | null;
}

export const appointmentsService = {
  /**
   * Get all appointments
   */
  getAll: async (params?: {
    status?: string;
    startDate?: string;
    endDate?: string;
    doctorId?: string;
  }): Promise<AppointmentsResponse> => {
    const response = await apiClient.get<AppointmentsResponse>('/api/hospital/appointments', { params });
    return response.data;
  },

  /**
   * Get appointment by ID
   */
  getById: async (id: string): Promise<{ appointment: AppointmentDetail }> => {
    const response = await apiClient.get<{ appointment: AppointmentDetail }>(
      `/api/hospital/appointments/${id}`
    );
    return response.data;
  },

  /**
   * Update appointment status
   */
  updateStatus: async (
    id: string,
    status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
  ): Promise<{ appointment: AppointmentDetail }> => {
    const response = await apiClient.patch<{ appointment: AppointmentDetail }>(
      `/api/hospital/appointments/${id}/status`,
      { status }
    );
    return response.data;
  },

  /**
   * Create an appointment
   */
  create: async (data: {
    caseId: string;
    title: string;
    description?: string;
    date: string;
    duration?: number;
    type?: string;
    meetingLink?: string;
    videoCallProvider?: string;
    preAppointmentNotes?: string;
  }) => {
    const response = await apiClient.post('/api/hospital/appointments', data);
    return response.data;
  },

  /**
   * Update an appointment
   */
  update: async (
    id: string,
    data: {
      title?: string;
      description?: string;
      date?: string;
      duration?: number;
      type?: string;
      meetingLink?: string;
      videoCallProvider?: string;
      preAppointmentNotes?: string;
    }
  ): Promise<{ appointment: AppointmentDetail }> => {
    const response = await apiClient.patch<{ appointment: AppointmentDetail }>(
      `/api/hospital/appointments/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Reschedule an appointment
   */
  reschedule: async (
    id: string,
    data: {
      date: string;
      timeSlotId?: string;
      reason?: string;
    }
  ): Promise<{ appointment: AppointmentDetail }> => {
    const response = await apiClient.post<{ appointment: AppointmentDetail }>(
      `/api/hospital/appointments/${id}/reschedule`,
      data
    );
    return response.data;
  },

  /**
   * Cancel an appointment with reason
   */
  cancel: async (
    id: string,
    data?: { reason?: string }
  ): Promise<{ appointment: AppointmentDetail }> => {
    const response = await apiClient.post<{ appointment: AppointmentDetail }>(
      `/api/hospital/appointments/${id}/cancel`,
      data || {}
    );
    return response.data;
  },

  /**
   * Update appointment notes
   */
  updateNotes: async (
    id: string,
    data: {
      preAppointmentNotes?: string;
      postAppointmentNotes?: string;
    }
  ): Promise<{ appointment: AppointmentDetail }> => {
    const response = await apiClient.patch<{ appointment: AppointmentDetail }>(
      `/api/hospital/appointments/${id}/notes`,
      data
    );
    return response.data;
  },
};
