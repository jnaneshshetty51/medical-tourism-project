/**
 * Doctor App - Dashboard API Service
 */

import apiClient from './client';

export interface DashboardStats {
  totalCases: number;
  activeCases: number;
  pendingOpinions: number;
  completedCases: number;
  patientCount: number;
  todayAppointments: number;
  averageRating: number;
  // New metrics
  newCasesPending: number;
  casesUnderReview: number;
  opinionsSubmitted: number;
  revisionsRequested: number;
  averageResponseTime: string;
  totalCasesReviewed: number;
}

export interface RecentCase {
  id: string;
  treatmentType: string;
  referenceNumber: string;
  status: string;
  assignedAt: string;
  patient: {
    name: string;
    country: string | null;
  };
}

export interface TodayAppointment {
  id: string;
  title: string;
  date: string;
  duration: number;
  type: string;
  status: string;
  patient: string;
  caseId: string;
}

export interface DashboardResponse {
  stats: DashboardStats;
  recentCases: RecentCase[];
  todayAppointments: TodayAppointment[];
  weeklyActivity?: number[]; // Activity data for last 7 days
}

export const dashboardService = {
  /**
   * Get dashboard data
   */
  get: async (): Promise<DashboardResponse> => {
    const response = await apiClient.get<DashboardResponse>('/api/doctor/dashboard');
    return response.data;
  },
};
