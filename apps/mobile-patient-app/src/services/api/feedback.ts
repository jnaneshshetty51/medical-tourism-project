/**
 * Patient App - Feedback API Service
 */

import apiClient from './client';

export interface FeedbackRequest {
  caseId: string;
  ratingHospital: number; // 1-5
  ratingService: number; // 1-5
  comment?: string;
  wouldRecommend?: boolean;
  consentToPublish?: boolean;
}

export interface FeedbackResponse {
  review: {
    id: string;
    caseId: string;
    ratingHospital: number;
    ratingService: number;
    comment: string | null;
    wouldRecommend: boolean;
    consentToPublish: boolean;
    isPublic: boolean;
    createdAt: string;
    case: {
      id: string;
      treatmentType: string;
      destinationCity: string | null;
    };
  };
}

export const feedbackService = {
  /**
   * Submit post-treatment feedback
   */
  submit: async (data: FeedbackRequest): Promise<FeedbackResponse> => {
    const response = await apiClient.post<FeedbackResponse>(
      '/api/patient/post-treatment/feedback',
      data
    );
    return response.data;
  },
};
