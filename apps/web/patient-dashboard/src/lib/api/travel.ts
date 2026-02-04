/**
 * Travel API Service for Patient Dashboard
 */

import { apiClient } from './client';

export interface TravelStatus {
  caseId: string;
  status: string;
  destination?: string;
  travelDate?: string;
  accommodation?: string;
}

export interface TravelResponse {
  travelStatus: TravelStatus[];
}

export interface TravelRequest {
  caseId: string;
  type: string;
  details?: string;
}

export interface TravelRequestResponse {
  request: {
    id: string;
    travelPlanId: string;
    type: string;
    details?: string;
    status: string;
    createdAt: string;
  };
}

export const travelService = {
  getAll: async (): Promise<TravelResponse> => {
    return apiClient.get<TravelResponse>('/api/patient/travel');
  },

  getByCaseId: async (caseId: string): Promise<TravelStatus> => {
    return apiClient.get<TravelStatus>(`/api/patient/travel/${caseId}`);
  },

  request: async (data: TravelRequest): Promise<TravelRequestResponse> => {
    return apiClient.post<TravelRequestResponse>('/api/patient/travel/requests', data);
  },
};
