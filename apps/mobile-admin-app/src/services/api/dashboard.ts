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
    try {
      const response = await apiClient.get<DashboardData>('/api/admin/dashboard');
      return response.data;
    } catch (error: any) {
      // Return mock data for development
      return {
        kpis: {
          activeCasesByStage: [
            { stage: 'NEW', count: 45 },
            { stage: 'REVIEW', count: 32 },
            { stage: 'QUOTE_SHARED', count: 28 },
            { stage: 'TREATMENT', count: 15 },
            { stage: 'COMPLETED', count: 127 },
          ],
          conversionFunnel: [
            { stage: 'Leads', count: 1250, percentage: 100 },
            { stage: 'Quotes', count: 890, percentage: 71.2 },
            { stage: 'Accepted', count: 445, percentage: 35.6 },
            { stage: 'Treatment', count: 312, percentage: 25.0 },
            { stage: 'Completed', count: 287, percentage: 23.0 },
          ],
          countryDemand: [
            { country: 'USA', count: 245 },
            { country: 'UK', count: 189 },
            { country: 'Canada', count: 156 },
            { country: 'Australia', count: 134 },
            { country: 'Germany', count: 98 },
          ],
          treatmentRevenue: [
            { treatment: 'Cardiac Surgery', revenue: 1250000 },
            { treatment: 'Orthopedic', revenue: 980000 },
            { treatment: 'Cosmetic', revenue: 750000 },
            { treatment: 'Dental', revenue: 420000 },
            { treatment: 'Cancer', revenue: 2100000 },
          ],
          hospitalRanking: [
            { hospital: 'Apollo Hospitals', score: 4.8, cases: 245 },
            { hospital: 'Fortis Healthcare', score: 4.6, cases: 189 },
            { hospital: 'Max Healthcare', score: 4.5, cases: 156 },
            { hospital: 'Manipal Hospitals', score: 4.4, cases: 134 },
          ],
          slaBreaches: 5,
          openEscalations: 12,
          financialSummary: {
            receivables: 2450000,
            payables: 1890000,
            netPosition: 560000,
          },
        },
        alerts: [
          {
            id: '1',
            type: 'SLA_VIOLATION',
            severity: 'HIGH',
            title: 'SLA Breach - Case #1234',
            message: 'Response time exceeded 24 hours',
            timestamp: new Date().toISOString(),
            caseId: '1234',
          },
          {
            id: '2',
            type: 'COMPLICATION',
            severity: 'CRITICAL',
            title: 'Complication Reported',
            message: 'Post-surgical complication in Case #1123',
            timestamp: new Date().toISOString(),
            caseId: '1123',
          },
          {
            id: '3',
            type: 'PAYMENT_DISPUTE',
            severity: 'MEDIUM',
            title: 'Payment Dispute',
            message: 'Patient disputing $5,000 charge',
            timestamp: new Date().toISOString(),
            caseId: '1098',
          },
          {
            id: '4',
            type: 'COMPLIANCE_RISK',
            severity: 'HIGH',
            title: 'Compliance Risk',
            message: 'Missing consent documentation',
            timestamp: new Date().toISOString(),
            caseId: '1156',
          },
        ],
      };
    }
  },
};
