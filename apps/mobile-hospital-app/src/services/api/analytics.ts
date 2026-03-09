/**
 * Hospital App - Analytics API Service
 */

import apiClient from './client';

export interface AnalyticsResponse {
  quotes: {
    total: number;
    accepted: number;
    pending: number;
    rejected: number;
    conversionRate: number;
    averageValue: number;
  };
  revenue: {
    total: number;
    monthly: Array<{ month: string; value: number }>;
    byTreatment: Array<{ treatment: string; value: number }>;
    trend: Array<{ date: string; value: number }>;
  };
  cases: {
    total: number;
    completed: number;
    inProgress: number;
    pending: number;
    cancelled: number;
    completionRate: number;
    averageCompletionTime: number;
    statusDistribution: Record<string, number>;
    completionTrend: Array<{ date: string; completed: number; total: number }>;
  };
  satisfaction: {
    average: number;
    trend: Array<{ date: string; rating: number; count: number }>;
    byTreatment: Array<{ treatment: string; rating: number; count: number }>;
  };
  doctorPerformance: Array<{
    doctorId: string;
    doctorName: string;
    totalCases: number;
    completedCases: number;
    averageRating: number;
    responseTime: number;
    completionRate: number;
  }>;
  demographics: {
    countries: Array<{ name: string; value: number }>;
    treatments: Array<{ name: string; value: number }>;
  };
  averageResponseTime: number; // in hours
  timeline: Array<{ month: string; count: number }>;
}

export type TimePeriod = '7d' | '30d' | '90d' | 'all' | 'custom';

export const analyticsService = {
  /**
   * Get analytics data
   */
  getAnalytics: async (params?: {
    startDate?: string;
    endDate?: string;
    period?: TimePeriod;
  }): Promise<AnalyticsResponse> => {
    const response = await apiClient.get<AnalyticsResponse>('/api/hospital/analytics', { params });
    return response.data;
  },

  /**
   * Export analytics report
   */
  exportReport: async (params?: {
    startDate?: string;
    endDate?: string;
    period?: TimePeriod;
    format?: 'pdf' | 'csv' | 'excel';
  }): Promise<Blob> => {
    const response = await apiClient.get('/api/hospital/analytics/export', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
};
