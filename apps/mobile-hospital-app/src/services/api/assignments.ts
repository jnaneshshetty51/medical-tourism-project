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
    const response = await apiClient.get<AssignmentsResponse>(
      `/api/hospital/cases/${caseId}/assignments`
    );
    return response.data;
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
