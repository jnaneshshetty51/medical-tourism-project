/**
 * Admin App - Reports & Analytics API Service
 */

import apiClient from './client';

export type ReportType =
  | 'COUNTRY_WISE_CASES'
  | 'TREATMENT_WISE_DEMAND'
  | 'HOSPITAL_WISE_REVENUE'
  | 'DOCTOR_RESPONSE_METRICS'
  | 'FUNNEL_DROP_OFFS';

export type ExportFormat = 'CSV' | 'PDF' | 'XLSX';
export type TimePeriod = '7d' | '30d' | '90d' | '1y' | 'custom';

export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  timePeriod?: TimePeriod;
  country?: string;
  hospitalId?: string;
  treatmentType?: string;
  doctorId?: string;
}

export interface CountryWiseCasesReport {
  country: string;
  totalCases: number;
  activeCases: number;
  completedCases: number;
  cancelledCases: number;
  revenue: number;
  percentage: number;
}

export interface TreatmentWiseDemandReport {
  treatmentType: string;
  totalRequests: number;
  convertedCases: number;
  conversionRate: number;
  avgQuoteValue: number;
  totalRevenue: number;
  trend: 'up' | 'down' | 'stable';
  percentageChange: number;
}

export interface HospitalWiseRevenueReport {
  hospitalId: string;
  hospitalName: string;
  totalRevenue: number;
  totalCases: number;
  avgCaseValue: number;
  revenueGrowth: number;
  topTreatments: Array<{
    treatmentType: string;
    revenue: number;
    cases: number;
  }>;
}

export interface DoctorResponseMetricsReport {
  doctorId: string;
  doctorName: string;
  specialization: string;
  hospitalName: string;
  totalOpinions: number;
  avgResponseTime: number; // hours
  revisionRate: number; // percentage
  averageRating: number;
  onTimeRate: number; // percentage
  totalCases: number;
}

export interface FunnelDropOffReport {
  stage: string;
  entered: number;
  completed: number;
  dropped: number;
  dropOffRate: number; // percentage
  avgTimeInStage: number; // hours
}

export interface ReportResponse<T> {
  report: T[];
  summary: {
    total: number;
    period: string;
    generatedAt: string;
  };
  metadata?: Record<string, any>;
}

export interface ScheduledReport {
  id: string;
  reportType: ReportType;
  format: ExportFormat;
  frequency: 'daily' | 'weekly' | 'monthly';
  filters: ReportFilters;
  recipients: string[];
  enabled: boolean;
  lastRun?: string;
  nextRun: string;
  createdAt: string;
}

export const reportsService = {
  // Country-wise Cases Report
  getCountryWiseCases: async (filters?: ReportFilters): Promise<ReportResponse<CountryWiseCasesReport>> => {
    try {
      const response = await apiClient.get<ReportResponse<CountryWiseCasesReport>>('/api/admin/reports/country-wise-cases', {
        params: filters,
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching country-wise cases report:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch country-wise cases report');
    }
  },

  // Treatment-wise Demand Report
  getTreatmentWiseDemand: async (filters?: ReportFilters): Promise<ReportResponse<TreatmentWiseDemandReport>> => {
    try {
      const response = await apiClient.get<ReportResponse<TreatmentWiseDemandReport>>('/api/admin/reports/treatment-wise-demand', {
        params: filters,
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching treatment-wise demand report:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch treatment-wise demand report');
    }
  },

  // Hospital-wise Revenue Report
  getHospitalWiseRevenue: async (filters?: ReportFilters): Promise<ReportResponse<HospitalWiseRevenueReport>> => {
    try {
      const response = await apiClient.get<ReportResponse<HospitalWiseRevenueReport>>('/api/admin/reports/hospital-wise-revenue', {
        params: filters,
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching hospital-wise revenue report:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch hospital-wise revenue report');
    }
  },

  // Doctor Response Metrics Report
  getDoctorResponseMetrics: async (filters?: ReportFilters): Promise<ReportResponse<DoctorResponseMetricsReport>> => {
    try {
      const response = await apiClient.get<ReportResponse<DoctorResponseMetricsReport>>('/api/admin/reports/doctor-response-metrics', {
        params: filters,
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching doctor response metrics report:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch doctor response metrics report');
    }
  },

  // Funnel Drop-offs Report
  getFunnelDropOffs: async (filters?: ReportFilters): Promise<ReportResponse<FunnelDropOffReport>> => {
    try {
      const response = await apiClient.get<ReportResponse<FunnelDropOffReport>>('/api/admin/reports/funnel-drop-offs', {
        params: filters,
      });
      return response.data;
    } catch (error: any) {
      console.error('Error fetching funnel drop-offs report:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch funnel drop-offs report');
    }
  },

  // Export Report
  exportReport: async (
    reportType: ReportType,
    format: ExportFormat,
    filters?: ReportFilters
  ): Promise<string> => {
    try {
      // For React Native, request base64 format
      const response = await apiClient.get(`/api/admin/reports/${reportType}/export`, {
        params: { format, base64: true, ...filters },
        responseType: 'text', // Get as text for base64
      });
      // If API returns JSON with base64 field, extract it
      try {
        const json = JSON.parse(response.data);
        return json.data || json.base64 || response.data;
      } catch {
        // If it's already a base64 string
        return response.data;
      }
    } catch (error: any) {
      console.error('Error exporting report:', error);
      throw new Error(error.response?.data?.message || 'Failed to export report');
    }
  },

  // Scheduled Reports
  getScheduledReports: async (): Promise<ScheduledReport[]> => {
    try {
      const response = await apiClient.get<ScheduledReport[]>('/api/admin/reports/scheduled');
      return response.data;
    } catch (error: any) {
      console.warn('⚠️ Backend unreachable. Using MOCK scheduled reports for development.');
      return [
        {
          id: '1',
          reportType: 'COUNTRY_WISE_CASES',
          format: 'PDF',
          frequency: 'weekly',
          filters: {
            timePeriod: '30d',
          },
          recipients: ['admin@astraveda.com'],
          enabled: true,
          nextRun: new Date(Date.now() + 86400000).toISOString(),
          createdAt: new Date().toISOString(),
        }
      ];
    }
  },

  createScheduledReport: async (scheduledReport: Omit<ScheduledReport, 'id' | 'createdAt' | 'lastRun' | 'nextRun'>): Promise<ScheduledReport> => {
    try {
      const response = await apiClient.post<ScheduledReport>('/api/admin/reports/scheduled', scheduledReport);
      return response.data;
    } catch (error: any) {
      console.error('Error creating scheduled report:', error);
      throw new Error(error.response?.data?.message || 'Failed to create scheduled report');
    }
  },

  updateScheduledReport: async (id: string, updates: Partial<ScheduledReport>): Promise<ScheduledReport> => {
    try {
      const response = await apiClient.patch<ScheduledReport>(`/api/admin/reports/scheduled/${id}`, updates);
      return response.data;
    } catch (error: any) {
      console.error('Error updating scheduled report:', error);
      throw new Error(error.response?.data?.message || 'Failed to update scheduled report');
    }
  },

  deleteScheduledReport: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/api/admin/reports/scheduled/${id}`);
    } catch (error: any) {
      console.error('Error deleting scheduled report:', error);
      throw new Error(error.response?.data?.message || 'Failed to delete scheduled report');
    }
  },
};
