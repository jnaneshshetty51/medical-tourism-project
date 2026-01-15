/**
 * Doctor App - Opinion Templates API Service
 */

import apiClient from './client';

export interface OpinionTemplate {
  id: string;
  doctorId?: string | null;
  hospitalId?: string | null;
  name: string;
  description?: string | null;
  category: string;
  specialization?: string | null;
  clinicalAssessmentTemplate: string;
  diagnosisTemplate?: string | null;
  treatmentPlanTemplate?: string | null;
  risksAndBenefitsTemplate?: string | null;
  alternativesTemplate?: string | null;
  variables?: string | null;
  isDefault: boolean;
  isPublic: boolean;
  isActive: boolean;
  usageCount: number;
  lastUsedAt?: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface TemplatesResponse {
  templates: OpinionTemplate[];
}

export interface ApplyTemplateRequest {
  variables?: Record<string, string>;
}

export interface ApplyTemplateResponse {
  appliedTemplate: {
    clinicalAssessment: string;
    diagnosis?: string | null;
    treatmentPlan?: string | null;
    risksAndBenefits?: string | null;
    alternatives?: string | null;
  };
}

export const templatesService = {
  /**
   * Get all templates available to the doctor
   */
  getAll: async (params?: {
    category?: string;
    specialization?: string;
  }): Promise<TemplatesResponse> => {
    const response = await apiClient.get<TemplatesResponse>('/api/doctor/opinion-templates', {
      params,
    });
    return response.data;
  },

  /**
   * Get a specific template
   */
  getById: async (id: string): Promise<{ template: OpinionTemplate }> => {
    const response = await apiClient.get<{ template: OpinionTemplate }>(
      `/api/doctor/opinion-templates/${id}`
    );
    return response.data;
  },

  /**
   * Create a new template
   */
  create: async (data: Partial<OpinionTemplate>): Promise<{ template: OpinionTemplate }> => {
    const response = await apiClient.post<{ template: OpinionTemplate }>(
      '/api/doctor/opinion-templates',
      data
    );
    return response.data;
  },

  /**
   * Update a template
   */
  update: async (
    id: string,
    data: Partial<OpinionTemplate>
  ): Promise<{ template: OpinionTemplate }> => {
    const response = await apiClient.put<{ template: OpinionTemplate }>(
      `/api/doctor/opinion-templates/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Delete a template
   */
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/api/doctor/opinion-templates/${id}`);
  },

  /**
   * Apply a template with variable substitution
   */
  apply: async (
    id: string,
    variables?: Record<string, string>
  ): Promise<ApplyTemplateResponse> => {
    const response = await apiClient.post<ApplyTemplateResponse>(
      `/api/doctor/opinion-templates/${id}/apply`,
      { variables }
    );
    return response.data;
  },
};
