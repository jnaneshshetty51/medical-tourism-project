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
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<SurveysResponse>('/api/hospital/surveys', { params });
    // return response.data;

    // Returning mock data for development
    return {
      surveys: [
        {
          id: 's1',
          surveyType: 'PATIENT_SATISFACTION',
          status: 'COMPLETED',
          case: {
            id: 'c1',
            treatmentType: 'Heart Bypass Surgery',
            patient: {
              name: 'John Doe',
              email: 'john.doe@example.com',
            },
          },
          responses: [1, 2, 3, 4, 5],
          createdAt: '2023-11-15T10:00:00Z',
        },
        {
          id: 's2',
          surveyType: 'PRE_OP_REVIEW',
          status: 'SENT',
          case: {
            id: 'c2',
            treatmentType: 'Knee Replacement',
            patient: {
              name: 'Jane Smith',
              email: 'jane.smith@example.com',
            },
          },
          responses: [],
          createdAt: '2023-11-18T14:30:00Z',
        },
        {
          id: 's3',
          surveyType: 'POST_OP_FOLLOWUP',
          status: 'PENDING',
          case: {
            id: 'c3',
            treatmentType: 'Dental Implant',
            patient: {
              name: 'Robert Brown',
              email: 'robert.b@example.com',
            },
          },
          responses: [],
          createdAt: '2023-11-19T09:00:00Z',
        },
      ],
      summary: {
        totalSent: 45,
        totalResponses: 32,
        responseRate: 71.1,
      },
    };
  },

  /**
   * Get survey by ID
   */
  getById: async (id: string): Promise<{ survey: SurveyDetail }> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<{ survey: SurveyDetail }>(`/api/hospital/surveys/${id}`);
    // return response.data;

    // Returning mock data for development
    return {
      survey: {
        id,
        surveyType: 'PATIENT_SATISFACTION',
        status: 'COMPLETED',
        surveyToken: 'abc-123-def',
        expiresAt: '2023-12-15T10:00:00Z',
        sentAt: '2023-11-15T10:00:00Z',
        sentVia: 'EMAIL',
        questions: [],
        template: {
          id: 't1',
          name: 'Post-Surgery Patient Satisfaction',
          description: 'Survey to gather feedback after surgical procedures.',
          surveyType: 'PATIENT_SATISFACTION',
          hasNPS: true,
          npsQuestion: 'How likely are you to recommend our hospital to a friend or colleague?',
        },
        case: {
          id: 'c1',
          treatmentType: 'Heart Bypass Surgery',
          patient: {
            id: 'p1',
            name: 'John Doe',
            email: 'john.doe@example.com',
          },
        },
        responses: [
          {
            id: 'r1',
            questionId: 'q1',
            questionText: 'Overall satisfaction with the surgical team?',
            questionType: 'RATING',
            answer: '5',
            npsScore: null,
            ratingScore: 5,
            createdAt: '2023-11-16T11:00:00Z',
          },
          {
            id: 'r2',
            questionId: 'q2',
            questionText: 'Cleanliness of the facilities?',
            questionType: 'RATING',
            answer: '4',
            npsScore: null,
            ratingScore: 4,
            createdAt: '2023-11-16T11:00:00Z',
          },
          {
            id: 'r3',
            questionId: 'q3',
            questionText: 'Would you recommend us?',
            questionType: 'NPS',
            answer: '10',
            npsScore: 10,
            ratingScore: null,
            createdAt: '2023-11-16T11:00:00Z',
          },
        ],
        createdAt: '2023-11-15T10:00:00Z',
      },
    };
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
    // In a real scenario, this would come from the API
    // const response = await apiClient.get('/api/hospital/surveys/templates');
    // return response.data;

    // Returning mock data for development
    return {
      templates: [
        {
          id: 't1',
          name: 'Post-Surgery Patient Satisfaction',
          description: 'Gather feedback after surgical procedures',
          surveyType: 'PATIENT_SATISFACTION',
          hasNPS: true,
          questionCount: 12,
          createdAt: '2023-01-15T10:00:00Z',
        },
        {
          id: 't2',
          name: 'Initial Consultation Feedback',
          description: 'Review patient experience during first visit',
          surveyType: 'CONSULTATION_FEEDBACK',
          hasNPS: true,
          questionCount: 8,
          createdAt: '2023-02-20T14:30:00Z',
        },
        {
          id: 't3',
          name: 'Facility & Cleanliness Survey',
          description: 'Monitor hospital maintenance standards',
          surveyType: 'FACILITY_REVIEW',
          hasNPS: false,
          questionCount: 5,
          createdAt: '2023-03-10T09:00:00Z',
        },
      ],
    };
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
    // In a real scenario, this would come from the API
    // const response = await apiClient.get('/api/hospital/surveys/analytics', {
    //   params: surveyId ? { surveyId } : undefined,
    // });
    // return response.data;

    // Returning mock data for development
    return {
      totalSurveys: 124,
      totalSent: 450,
      totalResponses: 312,
      responseRate: 69.3,
      averageRating: 4.75,
      averageNPS: 78,
      byType: [
        { type: 'PATIENT_SATISFACTION', count: 156, responseRate: 72.5 },
        { type: 'CONSULTATION_FEEDBACK', count: 98, responseRate: 65.2 },
        { type: 'FACILITY_REVIEW', count: 58, responseRate: 68.4 },
      ],
      byStatus: [
        { status: 'COMPLETED', count: 312 },
        { status: 'SENT', count: 84 },
        { status: 'PENDING', count: 54 },
      ],
      responseTrend: [
        { date: '2023-Q1', responses: 65 },
        { date: '2023-Q2', responses: 78 },
        { date: '2023-Q3', responses: 82 },
        { date: '2023-Q4', responses: 87 },
      ],
      ratingDistribution: [
        { rating: 5, count: 215 },
        { rating: 4, count: 72 },
        { rating: 3, count: 18 },
        { rating: 2, count: 5 },
        { rating: 1, count: 2 },
      ],
    };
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
