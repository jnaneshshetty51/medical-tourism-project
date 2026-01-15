/**
 * Patient App - Surveys API Service
 */

import apiClient from './client';

export interface Survey {
  id: string;
  surveyType: string;
  status: string;
  case: {
    id: string;
    treatmentType: string;
  } | null;
  hospital: {
    id: string;
    name: string;
  } | null;
  template: {
    id: string;
    name: string;
    description: string | null;
    surveyType: string;
    hasNPS: boolean;
  };
  questions: any[];
  responses: Array<{
    id: string;
    questionId: string;
    answer: string;
    npsScore: number | null;
    ratingScore: number | null;
  }>;
  sentAt: string;
  respondedAt: string | null;
  createdAt: string;
}

export interface SurveysResponse {
  surveys: Survey[];
}

export const surveysService = {
  /**
   * Get all surveys for the patient
   */
  getAll: async (params?: {
    status?: string;
  }): Promise<SurveysResponse> => {
    const response = await apiClient.get<SurveysResponse>('/api/patient/surveys', { params });
    return response.data;
  },

  /**
   * Get a specific survey by ID
   */
  getById: async (surveyId: string): Promise<{ survey: Survey }> => {
    const response = await apiClient.get<{ survey: Survey }>(`/api/patient/surveys/${surveyId}`);
    return response.data;
  },

  /**
   * Submit survey responses
   */
  submit: async (surveyId: string, responses: Array<{
    questionId: string;
    answer: any;
  }>): Promise<{ success: boolean }> => {
    const response = await apiClient.post<{ success: boolean }>('/api/patient/surveys', {
      surveyId,
      responses,
    });
    return response.data;
  },
};
