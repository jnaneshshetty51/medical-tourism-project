/**
 * Patient App - Travel API Service
 */

import apiClient from './client';

export interface TravelPlan {
  id?: string;
  caseId: string;
  visaStatus?: string;
  visaNotes?: string;
  visaChecklist?: Array<{
    id: string;
    label: string;
    status: string;
    required: boolean;
  }>;
  flightStatus?: string;
  flightDetails?: any; // Can be string (JSON) or parsed object
  hotelStatus?: string;
  hotelBooking?: {
    name?: string;
    address?: string;
    checkIn?: string;
    checkOut?: string;
    confirmationNumber?: string;
  };
  hotelDetails?: any;
  airportPickupStatus?: string;
  airportPickup?: {
    date?: string;
    time?: string;
    driverName?: string;
    driverPhone?: string;
  };
  airportPickupDetails?: any;
  travelDocuments?: Array<{
    id: string;
    title: string;
    status: string;
    description?: string;
  }>;
  itinerary?: Array<{
    day: string;
    items: string[];
  }>;
  emergencyContacts?: Array<{
    name: string;
    phone: string;
    type: string;
  }>;
  insuranceOptions?: Array<{
    provider: string;
    plan: string;
    coverage: string;
    premium: string;
    notes?: string;
  }>;
  localGuideInfo?: {
    city?: string;
    highlights?: string[];
    safetyTips?: string[];
    culturalTips?: string[];
  };
  currencyPreference?: string;
  currencyNotes?: string;
  requests?: TravelRequest[];
  createdAt?: string;
  updatedAt?: string;
}

export interface TravelRequest {
  id: string;
  caseId: string;
  type: string;
  status: string;
  requestedDate: string;
  details?: any;
}

export interface TravelPlanResponse {
  plan: TravelPlan;
  cases: Array<{ id: string; caseReference: string; treatmentType: string }>;
  selectedCaseId: string;
}

export interface TravelResponse {
  travelPlans: TravelPlan[];
}

export interface TravelRequestsResponse {
  requests: TravelRequest[];
}

export const travelService = {
  /**
   * Get travel plans for all active cases
   */
  getPlans: async (caseId?: string): Promise<TravelResponse> => {
    try {
      const params = caseId ? { caseId } : {};
      const response = await apiClient.get<TravelPlanResponse>('/api/patient/travel', { params });
      
      if (!response || !response.data) {
        throw new Error('Invalid response from server');
      }

      // Transform the API response to match the expected format
      // The API returns a single plan, but we wrap it in an array for consistency
      const plan = response.data.plan;
      
      if (!plan) {
        return { travelPlans: [] };
      }

      // Map hotelDetails to hotelBooking for backward compatibility with UI
      if (plan.hotelDetails && typeof plan.hotelDetails === 'object' && !plan.hotelBooking) {
        plan.hotelBooking = plan.hotelDetails as any;
      }

      // Map airportPickupDetails to airportPickup for backward compatibility with UI
      if (plan.airportPickupDetails && typeof plan.airportPickupDetails === 'object' && !plan.airportPickup) {
        plan.airportPickup = plan.airportPickupDetails as any;
      }

      // Map flightDetails if it's an object
      if (plan.flightDetails && typeof plan.flightDetails === 'object') {
        // Already parsed by API, no action needed
      }

      return {
        travelPlans: [plan],
      };
    } catch (error: any) {
      console.error('Error fetching travel plans:', error);
      // Re-throw the error so React Query can handle it properly
      throw error;
    }
  },

  /**
   * Get travel requests
   */
  getRequests: async (): Promise<TravelRequestsResponse> => {
    const response = await apiClient.get<TravelRequestsResponse>('/api/patient/travel-requests');
    return response.data;
  },

  /**
   * Create travel request
   */
  createRequest: async (data: {
    caseId: string;
    type: string;
    details?: any;
  }) => {
    const response = await apiClient.post('/api/patient/travel-requests', data);
    return response.data;
  },
};
