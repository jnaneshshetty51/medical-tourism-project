/**
 * Dashboard API Service for Doctor Dashboard
 */

import { apiClient } from './client';

export interface DashboardStats {
  totalCases: number;
  activeCases: number;
  pendingOpinions: number;
  completedCases: number;
  newCasesPending: number;
  casesUnderReview: number;
  opinionsSubmitted: number;
  revisionsRequested: number;
  averageResponseTime: string;
  totalCasesReviewed: number;
}

export interface RecentCase {
  id: string;
  treatmentType?: string;
  patient: {
    name: string;
    country?: string;
  };
  status: string;
  assignedAt: string;
}

export interface TodayAppointment {
  id: string;
  title: string;
  date: string;
  time: string;
  patient: {
    name: string;
  };
  status: string;
}

export interface DashboardResponse {
  stats: DashboardStats;
  recentCases: RecentCase[];
  todayAppointments: TodayAppointment[];
  weeklyActivity?: number[];
}

export const dashboardService = {
  get: async (): Promise<DashboardResponse> => {
    return apiClient.get<DashboardResponse>('/api/doctor/dashboard');
  },
};
