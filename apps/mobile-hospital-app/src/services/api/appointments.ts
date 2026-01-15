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
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<AppointmentsResponse>('/api/hospital/appointments', { params });
    // return response.data;

    // Returning mock data for development
    return {
      appointments: [
        {
          id: '1',
          title: 'Heart Bypass Surgery Consultation',
          description: 'Initial consultation and pre-op review',
          date: '2023-11-20T09:00:00Z',
          duration: 60,
          type: 'SURGERY_CONSULTATION',
          status: 'CONFIRMED',
          meetingLink: 'https://zoom.us/j/123456789',
          case: {
            id: 'c1',
            treatmentType: 'Heart Bypass Surgery',
            patient: {
              id: 'p1',
              name: 'James Wilson',
              email: 'james.wilson@example.com',
              phone: '+1 234 567 8901',
            },
          },
        },
        {
          id: '2',
          title: 'Hip Replacement Follow-up',
          description: 'Post-operative checkup and physical therapy review',
          date: '2023-11-20T10:30:00Z',
          duration: 30,
          type: 'FOLLOW_UP',
          status: 'CHECKED_IN',
          meetingLink: null,
          case: {
            id: 'c2',
            treatmentType: 'Hip Replacement',
            patient: {
              id: 'p2',
              name: 'Emma Thompson',
              email: 'emma.t@example.com',
              phone: '+44 7700 900000',
            },
          },
        },
        {
          id: '3',
          title: 'Dental Implant Consultation',
          description: 'X-ray review and treatment planning',
          date: '2023-11-20T11:00:00Z',
          duration: 45,
          type: 'CONSULTATION',
          status: 'PENDING',
          meetingLink: null,
          case: {
            id: 'c3',
            treatmentType: 'Dental Implants',
            patient: {
              id: 'p3',
              name: 'Hans Mueller',
              email: 'hans.m@example.de',
              phone: '+49 30 123456',
            },
          },
        },
      ],
      stats: {
        total: 25,
        pending: 8,
        confirmed: 12,
        completed: 4,
        cancelled: 1,
      },
    };
  },

  /**
   * Get appointment by ID
   */
  getById: async (id: string): Promise<{ appointment: AppointmentDetail }> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<{ appointment: AppointmentDetail }>(
    //   `/api/hospital/appointments/${id}`
    // );
    // return response.data;

    // Returning mock data for development
    return {
      appointment: {
        id,
        title: 'Heart Bypass Surgery Consultation',
        description: 'Initial consultation and pre-op review. Patient needs to bring all previous medical records.',
        date: '2023-11-20T09:00:00Z',
        duration: 60,
        type: 'SURGERY_CONSULTATION',
        status: 'CONFIRMED',
        meetingLink: 'https://zoom.us/j/123456789',
        case: {
          id: 'c1',
          treatmentType: 'Heart Bypass Surgery',
          patient: {
            id: 'p1',
            name: 'James Wilson',
            email: 'james.wilson@example.com',
            phone: '+1 234 567 8901',
          },
        },
        preAppointmentNotes: 'Patient has a history of hypertension.',
        postAppointmentNotes: null,
        timeSlot: {
          id: 'ts1',
          startTime: '2023-11-20T09:00:00Z',
          endTime: '2023-11-20T10:00:00Z',
        },
      },
    };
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
