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
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<TimelineResponse>(`/api/hospital/cases/${caseId}/timeline`);
    // return response.data;

    // Mock Data
    return {
      milestones: [
        {
          id: '1',
          title: 'Case Received',
          description: 'Case folder received and initial document verification started.',
          status: 'COMPLETED',
          expectedDate: new Date(Date.now() - 86400000 * 5).toISOString(),
          actualDate: new Date(Date.now() - 86400000 * 5).toISOString(),
          isCritical: true,
          isDelayed: false,
          delayDays: 0,
          displayOrder: 1,
        },
        {
          id: '2',
          title: 'Medical Opinion Submitted',
          description: 'Dr. Robert Smith submitted the preliminary medical opinion.',
          status: 'COMPLETED',
          expectedDate: new Date(Date.now() - 86400000 * 3).toISOString(),
          actualDate: new Date(Date.now() - 86400000 * 3).toISOString(),
          isCritical: true,
          isDelayed: false,
          delayDays: 0,
          displayOrder: 2,
        },
        {
          id: '3',
          title: 'Admission Scheduled',
          description: 'Patient admission confirmed for next week.',
          status: 'COMPLETED',
          expectedDate: new Date(Date.now() - 86400000 * 1).toISOString(),
          actualDate: new Date(Date.now() - 86400000 * 1).toISOString(),
          isCritical: false,
          isDelayed: false,
          delayDays: 0,
          displayOrder: 3,
        },
        {
          id: '4',
          title: 'Hospital Admission',
          description: 'Standard admission procedures and pre-op clearance.',
          status: 'IN_PROGRESS',
          expectedDate: new Date(Date.now() + 86400000 * 7).toISOString(),
          actualDate: null,
          isCritical: true,
          isDelayed: false,
          delayDays: 0,
          displayOrder: 4,
        },
        {
          id: '5',
          title: 'Surgery Date',
          description: 'Total Knee Replacement surgery scheduled.',
          status: 'PENDING',
          expectedDate: new Date(Date.now() + 86400000 * 8).toISOString(),
          actualDate: null,
          isCritical: true,
          isDelayed: false,
          delayDays: 0,
          displayOrder: 5,
        },
        {
          id: '6',
          title: 'Post-Op Observation',
          description: 'ICU/Ward monitoring and initial physiotherapy.',
          status: 'PENDING',
          expectedDate: new Date(Date.now() + 86400000 * 9).toISOString(),
          actualDate: null,
          isCritical: false,
          isDelayed: false,
          delayDays: 0,
          displayOrder: 6,
        },
      ],
      overallProgress: 45,
      criticalPath: [], // Can be populated if needed
    };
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
    // const response = await apiClient.post(`/api/hospital/cases/${caseId}/timeline`, data);
    // return response.data;
    console.log(`Creating milestone for case ${caseId}:`, data);
    return {
      milestone: {
        id: Date.now().toString(),
        title: data.name,
        description: data.description || '',
        status: 'PENDING',
        expectedDate: data.expectedDate || new Date().toISOString(),
        actualDate: null,
        isCritical: !!data.isCritical,
        isDelayed: false,
        delayDays: 0,
        displayOrder: data.displayOrder || 0,
      }
    };
  },
};
