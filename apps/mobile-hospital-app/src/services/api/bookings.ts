/**
 * Hospital App - Bookings API Service
 */

import apiClient from './client';

export interface Booking {
  id: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  resourceType: string;
  resourceName?: string;
  status: string;
  duration?: number;
  notes?: string;
  conflicts?: Conflict[];
  surgeon: {
    id: string;
    name: string;
    specialization: string;
  } | null;
  case: {
    id: string;
    treatmentType: string;
    patient: {
      name: string;
      email?: string;
      phone?: string;
    };
  } | null;
  availability?: {
    id: string;
    resourceType: string;
  };
}

export interface Conflict {
  type: string;
  message: string;
  conflictingBookingId?: string;
}

export interface BookingsResponse {
  bookings: Booking[];
  conflicts?: Conflict[];
}

export interface CreateBookingData {
  availabilityId: string;
  caseId?: string;
  resourceType: string;
  resourceName?: string;
  surgeonId?: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  duration?: number;
  patientName?: string;
  patientEmail?: string;
  patientPhone?: string;
  procedureType?: string;
  notes?: string;
  forceBooking?: boolean;
}

export const bookingsService = {
  /**
   * Get all bookings
   */
  getAll: async (params?: {
    status?: string;
    startDate?: string;
    endDate?: string;
    surgeonId?: string;
    resourceType?: string;
  }): Promise<BookingsResponse> => {
    const response = await apiClient.get<BookingsResponse>('/api/hospital/bookings', { params });
    return response.data;
  },

  /**
   * Get booking by ID
   */
  getById: async (id: string): Promise<{ booking: Booking }> => {
    const response = await apiClient.get<{ booking: Booking }>(`/api/hospital/bookings/${id}`);
    return response.data;
  },

  /**
   * Create a new booking
   */
  create: async (data: CreateBookingData): Promise<{ booking: Booking; conflicts?: Conflict[] }> => {
    const response = await apiClient.post('/api/hospital/bookings', data);
    return response.data;
  },

  /**
   * Update a booking
   */
  update: async (id: string, data: Partial<CreateBookingData>): Promise<{ booking: Booking }> => {
    const response = await apiClient.put(`/api/hospital/bookings/${id}`, data);
    return response.data;
  },

  /**
   * Cancel a booking
   */
  cancel: async (id: string, reason?: string): Promise<void> => {
    await apiClient.patch(`/api/hospital/bookings/${id}/cancel`, { reason });
  },

  /**
   * Check for conflicts before booking
   */
  checkConflicts: async (data: CreateBookingData): Promise<{ conflicts: Conflict[] }> => {
    const response = await apiClient.post('/api/hospital/bookings/check-conflicts', data);
    return response.data;
  },
};
