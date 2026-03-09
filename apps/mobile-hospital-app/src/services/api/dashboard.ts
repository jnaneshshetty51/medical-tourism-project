/**
 * Hospital App - Dashboard API Service
 */

import apiClient from './client';

export interface NextAction {
  id: string;
  type: string;
  title: string;
  description: string;
  priority: string;
  dueDate: string | null;
  caseId: string | null;
  case: {
    id: string;
    treatmentType: string;
  } | null;
}

export interface NextActionsResponse {
  actions: NextAction[];
}

export interface BedOccupancy {
  total: number;
  occupied: number;
}

export interface PatientRating {
  average: number;
  count: number;
  trend: number;
}

export interface DepartmentStat {
  id: string;
  name: string;
  icon: string;
  cases: number;
  revenue: number;
  trend: string;
  color: string;
}

export interface RecentActivity {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'quote' | 'payment' | 'message' | 'admission';
}

export interface UpcomingAppointment {
  id: string;
  patientName: string;
  patientCountry: string;
  treatmentType: string;
  time: string;
  status: 'confirmed' | 'pending' | 'checked-in';
  doctorName: string;
}

export interface StaffOnDuty {
  category: string;
  available: number;
  total: number;
  icon: string;
}

export interface InternationalStats {
  totalPatients: number;
  countries: number;
  averageStay: number;
  repeatVisits: number;
  topCountries: { country: string; flag: string; count: number; percentage: number }[];
}

export interface TreatmentSpecialty {
  id: string;
  name: string;
  icon: string;
  successRate: number;
  proceduresThisMonth: number;
  trend: 'up' | 'down' | 'stable';
  color: string;
}

export interface WeeklyInquiry {
  day: string;
  inquiries: number;
  quotes: number;
  conversions: number;
}

export interface DashboardData {
  stats: {
    cases: { total: number; active: number; completed: number };
    quotes: { total: number; accepted: number; sent: number };
    revenue: { received: number };
  };
  bedOccupancy: BedOccupancy;
  patientRating: PatientRating;
  departments: DepartmentStat[];
  recentActivity: RecentActivity[];
  upcomingAppointments: UpcomingAppointment[];
  staffOnDuty: StaffOnDuty[];
  internationalStats: InternationalStats;
  treatmentSpecialties: TreatmentSpecialty[];
  weeklyInquiries: WeeklyInquiry[];
}

export const dashboardService = {
  /**
   * Get dashboard data
   */
  getDashboard: async (): Promise<DashboardData> => {
    const response = await apiClient.get<DashboardData>('/api/hospital/dashboard');
    return response.data;
  },

  /**
   * Get next actions
   */
  getNextActions: async (): Promise<NextActionsResponse> => {
    const response = await apiClient.get<NextActionsResponse>('/api/hospital/dashboard/next-actions');
    return response.data;
  },
};
