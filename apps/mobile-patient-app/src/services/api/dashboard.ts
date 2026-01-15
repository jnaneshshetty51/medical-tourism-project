/**
 * Patient App - Dashboard API Service
 */

import apiClient from './client';

export interface DashboardStats {
  totalCases: number;
  activeCases: number;
  quotesReceived: number;
  pendingPayments: number;
}

export interface RecentCase {
  id: string;
  treatment: string;
  hospital: string;
  status: string;
  date: string;
}

export interface UpcomingAppointment {
  id: string;
  title: string;
  description?: string;
  date: string;
  duration?: number;
  type?: string;
  status: string;
  meetingLink?: string;
  videoCallProvider?: string;
  case?: {
    assignedTo?: { name: string } | null;
    patient?: { name: string } | null;
  };
}

export interface DashboardResponse {
  stats: DashboardStats;
  recentCases: RecentCase[];
  upcomingAppointments: UpcomingAppointment[];
}

export interface NextAction {
  id: string;
  title: string;
  description: string;
  actionLabel: string;
  type: 'urgent' | 'normal' | 'info';
  link: string;
  priority: number;
}

export interface NextActionsResponse {
  actions: NextAction[];
}

export const dashboardService = {
  /**
   * Get dashboard data (stats, recent cases, appointments)
   */
  getDashboard: async (): Promise<DashboardResponse> => {
    const response = await apiClient.get<DashboardResponse>('/api/patient/dashboard');
    return response.data;
  },

  /**
   * Get next actions for patient
   */
  getNextActions: async (): Promise<NextActionsResponse> => {
    const response = await apiClient.get<NextActionsResponse>('/api/patient/dashboard/next-actions');
    return response.data;
  },
};
