/**
 * Patient App - Analytics API Service
 */

import apiClient from './client';

export interface AnalyticsResponse {
  overview: {
    totalCases: number;
    activeCases: number;
    totalSpent: number;
    totalMessages: number;
    totalDocuments: number;
    totalAppointments: number;
  };
  caseStatusDistribution: Array<{
    status: string;
    count: number;
  }>;
  treatmentTypes: Array<{
    type: string;
    count: number;
  }>;
  paymentHistory: Array<{
    month: string;
    amount: number;
    count: number;
  }>;
  // Advanced analytics
  trends?: {
    caseGrowth: number; // Percentage change
    spendingTrend: number; // Percentage change
    engagementTrend: number; // Percentage change (messages, appointments)
  };
  predictions?: {
    projectedSpending: number; // Next period projection
    estimatedCaseCompletion: string; // Estimated date
    nextMilestone: {
      type: string;
      estimatedDate: string;
    };
  };
  activityTimeline?: Array<{
    date: string;
    type: 'case' | 'payment' | 'appointment' | 'message' | 'document';
    description: string;
    value?: number;
  }>;
  engagementMetrics?: {
    averageResponseTime: number; // Hours
    messageFrequency: number; // Messages per week
    appointmentAttendanceRate: number; // Percentage
    documentUploadRate: number; // Documents per case
  };
}

export const analyticsService = {
  /**
   * Get analytics data
   */
  getAnalytics: async (params?: {
    range?: '7d' | '30d' | '90d' | 'all';
  }): Promise<AnalyticsResponse> => {
    const response = await apiClient.get<AnalyticsResponse>('/api/patient/analytics', { params });
    return response.data;
  },
};
