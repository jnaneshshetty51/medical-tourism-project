/**
 * Hospital App - Surveys API Service
 */

import apiClient from './client';

export interface Survey {
  id: string;
  surveyType: string;
  status: string;
  case: {
    id: string;
    treatmentType: string;
    patient: {
      name: string;
      email: string;
    };
  } | null;
  responses: any[];
  createdAt: string;
}

export interface SurveysResponse {
  surveys: Survey[];
  summary: {
    totalSent: number;
    totalResponses: number;
    responseRate: number;
  };
}

export interface SurveyDetail {
  id: string;
  surveyType: string;
  status: string;
  surveyToken: string;
  expiresAt: string;
  sentAt: string | null;
  sentVia: string | null;
  questions: any[];
  template: {
    id: string;
    name: string;
    description: string | null;
    surveyType: string;
    hasNPS: boolean;
    npsQuestion: string | null;
  };
  case: {
    id: string;
    treatmentType: string;
    patient: {
      id: string;
      name: string;
      email: string;
    };
  } | null;
  responses: Array<{
    id: string;
    questionId: string;
    questionText: string;
    questionType: string;
    answer: string;
    npsScore: number | null;
    ratingScore: number | null;
    createdAt: string;
  }>;
  createdAt: string;
}

export const surveysService = {
  getAll: async (params?: {
    status?: string;
    caseId?: string;
  }): Promise<SurveysResponse> => {
    const response = await apiClient.get<SurveysResponse>('/api/hospital/surveys', { params });
    return response.data;
  },

  /**
   * Get survey by ID
   */
  getById: async (id: string): Promise<{ survey: SurveyDetail }> => {
    const response = await apiClient.get<{ survey: SurveyDetail }>(`/api/hospital/surveys/${id}`);
    return response.data;
  },

  /**
   * Create a survey
   */
  create: async (data: {
    templateId: string;
    caseId?: string;
    patientId: string;
    sendNow?: boolean;
  }): Promise<{ survey: Survey }> => {
    const response = await apiClient.post<{ survey: Survey }>('/api/hospital/surveys', data);
    return response.data;
  },

  getTemplates: async (): Promise<{
    templates: Array<{
      id: string;
      name: string;
      description: string | null;
      surveyType: string;
      hasNPS: boolean;
      questionCount: number;
      createdAt: string;
    }>;
  }> => {
    const response = await apiClient.get('/api/hospital/surveys/templates');
    return response.data;
  },

  /**
   * Get survey analytics
   */
  getAnalytics: async (surveyId?: string): Promise<{
    totalSurveys: number;
    totalSent: number;
    totalResponses: number;
    responseRate: number;
    averageRating: number;
    averageNPS: number;
    byType: Array<{
      type: string;
      count: number;
      responseRate: number;
    }>;
    byStatus: Array<{
      status: string;
      count: number;
    }>;
    responseTrend: Array<{
      date: string;
      responses: number;
    }>;
    ratingDistribution: Array<{
      rating: number;
      count: number;
    }>;
  }> => {
    const response = await apiClient.get('/api/hospital/surveys/analytics', {
      params: surveyId ? { surveyId } : undefined,
    });
    return response.data;
  },

  /**
   * Get response tracking data
   */
  getResponseTracking: async (surveyId: string): Promise<{
    surveyId: string;
    totalSent: number;
    totalResponses: number;
    pendingResponses: number;
    completedResponses: number;
    responseRate: number;
    averageCompletionTime: number;
    responses: Array<{
      id: string;
      patientName: string;
      patientEmail: string;
      status: string;
      startedAt: string | null;
      completedAt: string | null;
      completionTime: number | null;
    }>;
  }> => {
    const response = await apiClient.get(`/api/hospital/surveys/${surveyId}/tracking`);
    return response.data;
  },

  /**
   * Update survey
   */
  update: async (id: string, data: {
    caseId?: string;
    patientId?: string;
    expiresAt?: string;
    sendNow?: boolean;
  }): Promise<{ survey: SurveyDetail }> => {
    const response = await apiClient.put<{ survey: SurveyDetail }>(`/api/hospital/surveys/${id}`, data);
    return response.data;
  },

  /**
   * Send survey
   */
  send: async (id: string, data?: {
    via?: 'email' | 'sms';
    customMessage?: string;
  }): Promise<{ survey: SurveyDetail }> => {
    const response = await apiClient.post<{ survey: SurveyDetail }>(`/api/hospital/surveys/${id}/send`, data);
    return response.data;
  },

  /**
   * Export survey responses
   */
  exportResponses: async (id: string, format: 'csv' | 'excel' | 'pdf' = 'csv'): Promise<Blob> => {
    const response = await apiClient.get(`/api/hospital/surveys/${id}/export`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  },
};
