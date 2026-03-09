/**
 * Hospital App - Timeline API Service
 */

import apiClient from './client';

export interface Milestone {
  id: string;
  title: string;
  description: string;
  status: string;
  expectedDate: string | null;
  actualDate: string | null;
  isCritical: boolean;
  isDelayed: boolean;
  delayDays: number;
  displayOrder: number;
}

export interface TimelineResponse {
  milestones: Milestone[];
  overallProgress: number;
  criticalPath: Milestone[];
}

export const timelineService = {
  /**
   * Get timeline for a case
   */
  getByCaseId: async (caseId: string): Promise<TimelineResponse> => {
    const response = await apiClient.get<TimelineResponse>(`/api/hospital/cases/${caseId}/timeline`);
    return response.data;
  },

  /**
   * Create a milestone for a case
   */
  createMilestone: async (caseId: string, data: {
    name: string;
    description?: string;
    category: string;
    expectedDate?: string;
    isCritical?: boolean;
    assignedTo?: string;
    dependsOn?: string[];
    displayOrder?: number;
    color?: string;
    icon?: string;
  }): Promise<{ milestone: any }> => {
    const response = await apiClient.post(`/api/hospital/cases/${caseId}/timeline`, data);
    return response.data;
  },
};
