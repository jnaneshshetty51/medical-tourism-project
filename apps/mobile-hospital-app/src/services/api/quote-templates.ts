/**
 * Hospital App - Quote Templates API Service
 */

import apiClient from './client';

export interface QuoteTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  procedureName: string;
  currency: string;
  hospitalStayDays?: number;
  totalStayDays?: number;
  roomType?: string;
  inclusions?: string; // JSON array or text
  exclusions?: string; // JSON array or text
  notes?: string;
  termsAndConditions?: string;
  isDefault: boolean;
  isActive: boolean;
  packages?: any[];
}

export interface QuoteTemplatesResponse {
  templates: QuoteTemplate[];
}

export const quoteTemplatesService = {
  /**
   * Get all quote templates
   */
  getAll: async (params?: {
    category?: string;
    isActive?: boolean;
    approvalStatus?: string;
  }): Promise<QuoteTemplatesResponse> => {
    const response = await apiClient.get<QuoteTemplatesResponse>('/api/hospital/quotes/templates', { params });
    return response.data;
  },

  /**
   * Get quote template by ID
   */
  getById: async (id: string): Promise<QuoteTemplate> => {
    const response = await apiClient.get<{ template: QuoteTemplate }>(`/api/hospital/quotes/templates/${id}`);
    return response.data.template;
  },

  /**
   * Create a new quote template
   */
  create: async (data: Partial<QuoteTemplate>): Promise<QuoteTemplate> => {
    try {
      const response = await apiClient.post<{ template: QuoteTemplate }>('/api/hospital/quotes/templates', data);
      return response.data.template;
    } catch (error: any) {
      console.error('Error creating template:', error);
      throw new Error(error.response?.data?.error || 'Failed to create template');
    }
  },

  /**
   * Update a quote template
   */
  update: async (id: string, data: Partial<QuoteTemplate>): Promise<QuoteTemplate> => {
    try {
      const response = await apiClient.put<{ template: QuoteTemplate }>(`/api/hospital/quotes/templates/${id}`, data);
      return response.data.template;
    } catch (error: any) {
      console.error('Error updating template:', error);
      throw new Error(error.response?.data?.error || 'Failed to update template');
    }
  },

  /**
   * Delete a quote template
   */
  delete: async (id: string): Promise<void> => {
    try {
      await apiClient.delete(`/api/hospital/quotes/templates/${id}`);
    } catch (error: any) {
      console.error('Error deleting template:', error);
      throw new Error(error.response?.data?.error || 'Failed to delete template');
    }
  },

  /**
   * Generate a quote from a template
   */
  generateQuote: async (templateId: string, caseId: string, packageId?: string, customizations?: any): Promise<any> => {
    try {
      const response = await apiClient.post(`/api/hospital/quotes/templates/${templateId}/generate`, {
        caseId,
        packageId,
        customizations,
      });
      return response.data;
    } catch (error: any) {
      console.error('Error generating quote from template:', error);
      throw new Error(error.response?.data?.error || 'Failed to generate quote');
    }
  },
};
