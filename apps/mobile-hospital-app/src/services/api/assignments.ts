/**
 * Hospital App - Case Assignments API Service
 */

import apiClient from './client';

export interface CaseAssignment {
  id: string;
  caseId: string;
  doctorId: string;
  role: 'PRIMARY' | 'ASSISTANT' | 'CONSULTANT';
  notes: string | null;
  assignedBy: string;
  assignedAt: string;
  dueDate: string | null;
  doctor: {
    id: string;
    name: string;
    specialization: string;
  };
}

export interface AssignmentsResponse {
  assignments: CaseAssignment[];
}

export const assignmentsService = {
  /**
   * Get all assignments for a case
   */
  getByCaseId: async (caseId: string): Promise<AssignmentsResponse> => {
    // In a real scenario, this would come from the API
    // const response = await apiClient.get<AssignmentsResponse>(
    //   `/api/hospital/cases/${caseId}/assignments`
    // );
    // return response.data;

    // Mock Data for development
    return {
      assignments: [
        {
          id: 'as1',
          caseId,
          doctorId: 'd1',
          role: 'PRIMARY',
          notes: 'Leading the cardiac surgery team.',
          assignedBy: 'Admin',
          assignedAt: '2023-11-20T10:00:00Z',
          dueDate: null,
          doctor: {
            id: 'd1',
            name: 'Dr. James Wilson',
            specialization: 'Cardiac Surgery',
          },
        },
        {
          id: 'as2',
          caseId,
          doctorId: 'd2',
          role: 'CONSULTANT',
          notes: 'Providing neurological consultation.',
          assignedBy: 'Admin',
          assignedAt: '2023-11-21T09:00:00Z',
          dueDate: null,
          doctor: {
            id: 'd2',
            name: 'Dr. Sarah Smith',
            specialization: 'Neurology',
          },
        },
      ],
    };
  },

  /**
   * Create a new assignment
   */
  create: async (caseId: string, data: { doctorId: string; role?: string; notes?: string }) => {
    const response = await apiClient.post(`/api/hospital/cases/${caseId}/assignments`, data);
    return response.data;
  },

  /**
   * Delete an assignment
   */
  delete: async (caseId: string, assignmentId: string) => {
    const response = await apiClient.delete(
      `/api/hospital/cases/${caseId}/assignments/${assignmentId}`
    );
    return response.data;
  },
};
