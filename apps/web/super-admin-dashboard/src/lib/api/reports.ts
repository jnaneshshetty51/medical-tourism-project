/**
 * Reports API Service for Super Admin Dashboard
 * Aggregates data from multiple sources for reporting
 */

import { dashboardService } from './dashboard';
import { casesService } from './cases';
import { patientsService } from './patients';
import { hospitalsService } from './hospitals';
import { financeService } from './finance';
import { auditService } from './audit';
import { doctorsService } from './doctors';

export interface ReportData {
  summary: {
    totalCases: number;
    totalPatients: number;
    totalHospitals: number;
    totalDoctors: number;
    totalRevenue: number;
    activeCases: number;
  };
  casesByStage: Array<{ stage: string; count: number }>;
  casesByStatus: Array<{ status: string; count: number }>;
  patientsByCountry: Array<{ country: string; count: number }>;
  revenueByMonth: Array<{ month: string; revenue: number }>;
  auditActivity: Array<{ action: string; count: number }>;
}

export const reportsService = {
  generateReport: async (type: string, params?: {
    startDate?: string;
    endDate?: string;
    format?: 'json' | 'csv' | 'pdf';
  }): Promise<ReportData> => {
    // Aggregate data from multiple sources
    const [dashboard, cases, patients, hospitals, doctors, finance, audit] = await Promise.all([
      dashboardService.getDashboardData().catch(() => null),
      casesService.getAll({ page: 1, pageSize: 1000 }).catch(() => null),
      patientsService.getAll({ page: 1, pageSize: 1000 }).catch(() => null),
      hospitalsService.getAll({ page: 1, pageSize: 1000 }).catch(() => null),
      doctorsService.getAll({ page: 1, limit: 1000 }).catch(() => null),
      financeService.getPayments({ page: 1, limit: 1000, ...params }).catch(() => null),
      auditService.getStats(params).catch(() => null),
    ]);

    // Process and aggregate data
    const summary = {
      totalCases: cases?.total || 0,
      totalPatients: patients?.total || 0,
      totalHospitals: hospitals?.total || 0,
      totalDoctors: doctors?.total || 0,
      totalRevenue: finance?.summary?.totalAmount || 0,
      activeCases: cases?.cases?.filter((c: any) => c.status === 'ACTIVE').length || 0,
    };

    // Group cases by stage
    const casesByStage = cases?.cases?.reduce((acc: any, c: any) => {
      const stage = c.stage || 'UNKNOWN';
      acc[stage] = (acc[stage] || 0) + 1;
      return acc;
    }, {}) || {};

    // Group cases by status
    const casesByStatus = cases?.cases?.reduce((acc: any, c: any) => {
      acc[c.status] = (acc[c.status] || 0) + 1;
      return acc;
    }, {}) || {};

    // Group patients by country
    const patientsByCountry = patients?.patients?.reduce((acc: any, p: any) => {
      const country = p.country || 'Unknown';
      acc[country] = (acc[country] || 0) + 1;
      return acc;
    }, {}) || {};

    return {
      summary,
      casesByStage: Object.entries(casesByStage).map(([stage, count]) => ({ stage, count: count as number })),
      casesByStatus: Object.entries(casesByStatus).map(([status, count]) => ({ status, count: count as number })),
      patientsByCountry: Object.entries(patientsByCountry).map(([country, count]) => ({ country, count: count as number })),
      revenueByMonth: [], // Would need time-series data
      auditActivity: audit?.byAction?.map((item: any) => ({ action: item.action, count: item.count })) || [],
    };
  },
};
