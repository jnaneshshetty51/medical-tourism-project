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
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<AnalyticsResponse>('/api/hospital/analytics', { params });
    // return response.data;

    // For now, returning mock data for development
    return {
      averageResponseTime: 2.4,
      quotes: {
        total: 154,
        accepted: 68,
        pending: 42,
        rejected: 44,
        conversionRate: 44.2,
        averageValue: 12500,
      },
      revenue: {
        total: 852000,
        monthly: [
          { month: 'Jan', value: 45000 },
          { month: 'Feb', value: 52000 },
          { month: 'Mar', value: 48000 },
          { month: 'Apr', value: 61000 },
          { month: 'May', value: 55000 },
          { month: 'Jun', value: 67000 },
          { month: 'Jul', value: 72000 },
          { month: 'Aug', value: 68000 },
          { month: 'Sep', value: 75000 },
          { month: 'Oct', value: 82000 },
          { month: 'Nov', value: 88000 },
          { month: 'Dec', value: 95000 },
        ],
        byTreatment: [
          { treatment: 'Cardiac Surgery', value: 320000 },
          { treatment: 'Orthopedics', value: 210000 },
          { treatment: 'Fertility', value: 150000 },
          { treatment: 'Cosmetic surgery', value: 110000 },
          { treatment: 'Dental', value: 62000 },
        ],
        trend: [
          { date: '2023-12-01', value: 85000 },
          { date: '2023-12-15', value: 92000 },
          { date: '2024-01-01', value: 95000 },
        ],
      },
      cases: {
        total: 245,
        completed: 182,
        inProgress: 35,
        pending: 18,
        cancelled: 10,
        completionRate: 74.3,
        averageCompletionTime: 42,
        statusDistribution: {
          'Completed': 182,
          'In Progress': 35,
          'Pending': 18,
          'Cancelled': 10,
        },
        completionTrend: [
          { date: '2023-10', completed: 15, total: 20 },
          { date: '2023-11', completed: 18, total: 22 },
          { date: '2023-12', completed: 22, total: 25 },
        ],
      },
      satisfaction: {
        average: 4.8,
        trend: [
          { date: '2023-10', rating: 4.6, count: 24 },
          { date: '2023-11', rating: 4.7, count: 28 },
          { date: '2023-12', rating: 4.8, count: 32 },
        ],
        byTreatment: [
          { treatment: 'Cardiac Surgery', rating: 4.9, count: 42 },
          { treatment: 'Orthopedics', rating: 4.7, count: 35 },
          { treatment: 'Cosmetic', rating: 4.8, count: 28 },
        ],
      },
      doctorPerformance: [
        { doctorId: '1', doctorName: 'Dr. Sarah Smith', totalCases: 45, completedCases: 42, averageRating: 4.9, responseTime: 2.5, completionRate: 93 },
        { doctorId: '2', doctorName: 'Dr. James Wilson', totalCases: 38, completedCases: 32, averageRating: 4.7, responseTime: 4.2, completionRate: 84 },
        { doctorId: '3', doctorName: 'Dr. Elena Rodriguez', totalCases: 52, completedCases: 48, averageRating: 4.8, responseTime: 3.1, completionRate: 92 },
      ],
      demographics: {
        countries: [
          { name: 'USA', value: 45 },
          { name: 'UK', value: 32 },
          { name: 'Canada', value: 18 },
          { name: 'Germany', value: 15 },
          { name: 'UAE', value: 25 },
        ],
        treatments: [
          { name: 'Knee Replacement', value: 42 },
          { name: 'LASIK', value: 35 },
          { name: 'IVF', value: 28 },
          { name: 'Rhinoplasty', value: 24 },
          { name: 'Root Canal', value: 18 },
        ],
      },
      timeline: [
        { month: 'Oct', count: 42 },
        { month: 'Nov', count: 48 },
        { month: 'Dec', count: 55 },
      ],
    };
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
