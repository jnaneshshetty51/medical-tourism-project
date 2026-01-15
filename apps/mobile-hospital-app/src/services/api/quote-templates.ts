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

const MOCK_TEMPLATES: QuoteTemplate[] = [
  {
    id: 't1',
    name: 'General Consultation',
    description: 'Standard consultation package',
    category: 'Consultation',
    procedureName: 'General Consultation',
    currency: 'USD',
    hospitalStayDays: 0,
    totalStayDays: 1,
    roomType: 'Outpatient',
    inclusions: JSON.stringify(['Consultation fee', 'Basic Vitals']),
    exclusions: JSON.stringify(['Lab tests', 'Medicines']),
    notes: 'Please arrive 15 mins early',
    termsAndConditions: 'Standard terms apply',
    isDefault: true,
    isActive: true,
  },
  {
    id: 't2',
    name: 'Standard Surgery',
    description: 'Basic surgery package',
    category: 'Surgery',
    procedureName: 'Surgery',
    currency: 'USD',
    hospitalStayDays: 3,
    totalStayDays: 5,
    roomType: 'Private Room',
    inclusions: JSON.stringify(['Surgery fee', 'Room charges', 'Nursing']),
    exclusions: JSON.stringify(['Special equipment', 'Implants']),
    notes: 'Fasting required 12 hours prior',
    termsAndConditions: 'Advance payment required',
    isDefault: false,
    isActive: true,
  }
];

export const quoteTemplatesService = {
  /**
   * Get all quote templates
   */
  getAll: async (params?: {
    category?: string;
    isActive?: boolean;
    approvalStatus?: string;
  }): Promise<QuoteTemplatesResponse> => {
    try {
      const response = await apiClient.get<QuoteTemplatesResponse>('/api/hospital/quotes/templates', { params });
      return response.data;
    } catch (error) {
      console.log('Error fetching templates, using mock data:', error);
      return { templates: MOCK_TEMPLATES };
    }
  },

  /**
   * Get quote template by ID
   */
  getById: async (id: string): Promise<QuoteTemplate> => {
    try {
      const response = await apiClient.get<{ template: QuoteTemplate }>(`/api/hospital/quotes/templates/${id}`);
      return response.data.template;
    } catch (error) {
      console.log('Error fetching template by id, using mock data:', error);
      const template = MOCK_TEMPLATES.find(t => t.id === id);
      if (!template) throw new Error('Template not found');
      return template;
    }
  },

  /**
   * Create a new quote template
   */
  create: async (data: Partial<QuoteTemplate>): Promise<QuoteTemplate> => {
    try {
      const response = await apiClient.post<{ template: QuoteTemplate }>('/api/hospital/quotes/templates', data);
      return response.data.template;
    } catch (error: any) {
      console.log('Error creating template:', error);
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
      console.log('Error updating template:', error);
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
      console.log('Error deleting template:', error);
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
      console.log('Error generating quote from template:', error);
      throw new Error(error.response?.data?.error || 'Failed to generate quote');
    }
  },
};
