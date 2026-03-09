/**
 * Admin App - Dashboard API Service
 */

import apiClient from './client';

export interface DashboardKPIs {
  activeCasesByStage: Array<{ stage: string; count: number }>;
  conversionFunnel: Array<{ stage: string; count: number; percentage: number }>;
  countryDemand: Array<{ country: string; count: number }>;
  treatmentRevenue: Array<{ treatment: string; revenue: number }>;
  hospitalRanking: Array<{ hospital: string; score: number; cases: number }>;
  slaBreaches: number;
  openEscalations: number;
  financialSummary: {
    receivables: number;
    payables: number;
    netPosition: number;
  };
}

export interface Alert {
  id: string;
  type: 'SLA_VIOLATION' | 'COMPLICATION' | 'PAYMENT_DISPUTE' | 'COMPLIANCE_RISK';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  message: string;
  timestamp: string;
  caseId?: string;
  hospitalId?: string;
}

export interface DashboardData {
  kpis: DashboardKPIs;
  alerts: Alert[];
}

export const dashboardService = {
  getDashboardData: async (): Promise<DashboardData> => {
    const response = await apiClient.get<DashboardData>('/api/admin/dashboard');
    return response.data;
  },
};
