/**
 * Dashboard API Service
 */

import { apiClient } from './client';

export interface DashboardStats {
  totalCases: number;
  activeCases: number;
  pendingQuotes: number;
  totalRevenue: number;
  monthlyRevenue: number;
  conversionRate: number;
  averageQuoteValue: number;
}

export interface RecentCase {
  id: string;
  treatmentType?: string;
  status: string;
  createdAt: string;
  patient: {
    id: string;
    name: string;
    email: string;
  };
}

export interface PendingQuote {
  id: string;
  caseId: string;
  status: string;
  costMin?: number;
  costMax?: number;
  case: {
    id: string;
    treatmentType?: string;
    patient: {
      name: string;
    };
  };
}

export interface UpcomingAppointment {
  id: string;
  date: string;
  time: string;
  status: string;
  case: {
    id: string;
    treatmentType?: string;
    patient: {
      name: string;
      email: string;
    };
  };
}

export interface DashboardResponse {
  stats: DashboardStats;
  recentCases: RecentCase[];
  pendingQuotes: PendingQuote[];
  upcomingAppointments: UpcomingAppointment[];
}

export const dashboardService = {
  getDashboard: async (): Promise<DashboardResponse> => {
    return apiClient.get<DashboardResponse>('/api/hospital/dashboard');
  },
};
