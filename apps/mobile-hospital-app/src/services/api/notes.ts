/**
 * Hospital App - Case Notes API Service
 */

import apiClient from './client';

export interface CaseNote {
  id: string;
  caseId: string;
  content: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface NotesResponse {
  notes: CaseNote[];
}

export const notesService = {
  /**
   * Get all notes for a case
   */
  getByCaseId: async (caseId: string): Promise<NotesResponse> => {
    const response = await apiClient.get<NotesResponse>(`/api/hospital/cases/${caseId}/notes`);
    return response.data;
  },

  /**
   * Create a new note
   */
  create: async (caseId: string, content: string) => {
    const response = await apiClient.post(`/api/hospital/cases/${caseId}/notes`, { content });
    return response.data;
  },

  /**
   * Update a note
   */
  update: async (caseId: string, noteId: string, content: string) => {
    const response = await apiClient.patch(`/api/hospital/cases/${caseId}/notes/${noteId}`, {
      content,
    });
    return response.data;
  },

  /**
   * Delete a note
   */
  delete: async (caseId: string, noteId: string) => {
    const response = await apiClient.delete(`/api/hospital/cases/${caseId}/notes/${noteId}`);
    return response.data;
  },
};
