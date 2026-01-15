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
    // In a real scenario, this would come from the API
    // const response = await apiClient.get('/api/hospital/dashboard');
    // return response.data;

    // For now, returning mock data mixed with what might be real structure
    return {
      stats: {
        cases: { total: 154, active: 42, completed: 112 },
        quotes: { total: 89, accepted: 34, sent: 45 },
        revenue: { received: 452000 },
      },
      bedOccupancy: {
        total: 200,
        occupied: 164,
      },
      patientRating: {
        average: 4.8,
        count: 128,
        trend: 0.2,
      },
      departments: [
        { id: 'cardiology', name: 'Cardiology', icon: 'heart', cases: 42, revenue: 125000, color: '#E91E63', trend: '+12%' },
        { id: 'orthopedics', name: 'Orthopedics', icon: 'accessibility', cases: 35, revenue: 98000, color: '#2196F3', trend: '+8%' },
        { id: 'neurology', name: 'Neurology', icon: 'hardware-chip', cases: 28, revenue: 110000, color: '#9C27B0', trend: '+5%' },
        { id: 'oncology', name: 'Oncology', icon: 'pulse', cases: 15, revenue: 85000, color: '#FF9800', trend: '-2%' },
      ],
      recentActivity: [
        { id: '1', title: 'New Quote Request', description: 'Sarah Connor requested a quote for Knee Replacement', time: '10 min ago', type: 'quote' },
        { id: '2', title: 'Payment Received', description: 'Received $5,000 for Case #4928', time: '1 hour ago', type: 'payment' },
        { id: '3', title: 'New Message', description: 'Dr. House replied to Case #3321', time: '2 hours ago', type: 'message' },
        { id: '4', title: 'Admission', description: 'Patient John Doe admitted for Surgery', time: '4 hours ago', type: 'admission' },
      ],
      upcomingAppointments: [
        { id: '1', patientName: 'James Wilson', patientCountry: 'USA', treatmentType: 'Heart Bypass Surgery', time: '09:00 AM', status: 'confirmed', doctorName: 'Dr. Patel' },
        { id: '2', patientName: 'Emma Thompson', patientCountry: 'UK', treatmentType: 'Hip Replacement', time: '10:30 AM', status: 'checked-in', doctorName: 'Dr. Singh' },
        { id: '3', patientName: 'Hans Mueller', patientCountry: 'Germany', treatmentType: 'Dental Implants', time: '11:00 AM', status: 'pending', doctorName: 'Dr. Sharma' },
        { id: '4', patientName: 'Maria Garcia', patientCountry: 'Spain', treatmentType: 'IVF Consultation', time: '02:00 PM', status: 'confirmed', doctorName: 'Dr. Reddy' },
        { id: '5', patientName: 'Ahmed Hassan', patientCountry: 'UAE', treatmentType: 'Knee Arthroscopy', time: '03:30 PM', status: 'confirmed', doctorName: 'Dr. Kumar' },
      ],
      staffOnDuty: [
        { category: 'Doctors', available: 18, total: 24, icon: 'medical' },
        { category: 'Nurses', available: 42, total: 48, icon: 'heart' },
        { category: 'Surgeons', available: 8, total: 12, icon: 'cut' },
        { category: 'Support', available: 15, total: 20, icon: 'people' },
      ],
      internationalStats: {
        totalPatients: 847,
        countries: 32,
        averageStay: 8.5,
        repeatVisits: 23,
        topCountries: [
          { country: 'United States', flag: '🇺🇸', count: 186, percentage: 22 },
          { country: 'United Kingdom', flag: '🇬🇧', count: 142, percentage: 17 },
          { country: 'Germany', flag: '🇩🇪', count: 98, percentage: 12 },
          { country: 'UAE', flag: '🇦🇪', count: 87, percentage: 10 },
          { country: 'Australia', flag: '🇦🇺', count: 65, percentage: 8 },
        ],
      },
      treatmentSpecialties: [
        { id: '1', name: 'Cardiac Surgery', icon: 'heart', successRate: 98.5, proceduresThisMonth: 24, trend: 'up', color: '#E91E63' },
        { id: '2', name: 'Orthopedics', icon: 'accessibility', successRate: 97.2, proceduresThisMonth: 38, trend: 'up', color: '#2196F3' },
        { id: '3', name: 'Oncology', icon: 'pulse', successRate: 89.5, proceduresThisMonth: 15, trend: 'stable', color: '#9C27B0' },
        { id: '4', name: 'Fertility', icon: 'flower', successRate: 76.8, proceduresThisMonth: 42, trend: 'up', color: '#4CAF50' },
        { id: '5', name: 'Cosmetic', icon: 'sparkles', successRate: 99.1, proceduresThisMonth: 56, trend: 'up', color: '#FF9800' },
      ],
      weeklyInquiries: [
        { day: 'Mon', inquiries: 28, quotes: 18, conversions: 8 },
        { day: 'Tue', inquiries: 35, quotes: 24, conversions: 12 },
        { day: 'Wed', inquiries: 42, quotes: 30, conversions: 15 },
        { day: 'Thu', inquiries: 38, quotes: 26, conversions: 11 },
        { day: 'Fri', inquiries: 45, quotes: 32, conversions: 18 },
        { day: 'Sat', inquiries: 22, quotes: 14, conversions: 6 },
        { day: 'Sun', inquiries: 15, quotes: 8, conversions: 4 },
      ],
    };
  },

  /**
   * Get next actions
   */
  getNextActions: async (): Promise<NextActionsResponse> => {
    const response = await apiClient.get<NextActionsResponse>('/api/hospital/dashboard/next-actions');
    return response.data;
  },
};
