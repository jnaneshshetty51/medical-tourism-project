/**
 * System Controls API Service
 */

import apiClient from './client';

export interface SystemConfig {
  maintenanceMode: boolean;
  maintenanceMessage?: string;
  apiRateLimit: number;
  sessionTimeout: number;
  maxFileUploadSize: number;
  allowedFileTypes: string[];
  emailNotificationsEnabled: boolean;
  smsNotificationsEnabled: boolean;
  pushNotificationsEnabled: boolean;
}

export interface FeatureToggle {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  category: 'core' | 'payment' | 'communication' | 'analytics' | 'compliance';
  updatedAt: string;
  updatedBy: string;
}

export interface CountryControl {
  countryCode: string;
  countryName: string;
  enabled: boolean;
  restrictions?: {
    treatments?: string[];
    maxCasesPerMonth?: number;
    requiresApproval?: boolean;
  };
  updatedAt: string;
  updatedBy: string;
}

export interface TreatmentControl {
  treatmentId: string;
  treatmentName: string;
  enabled: boolean;
  restrictions?: {
    countries?: string[];
    hospitals?: string[];
    requiresSpecialApproval?: boolean;
    minAge?: number;
    maxAge?: number;
  };
  updatedAt: string;
  updatedBy: string;
}

export interface PolicyRule {
  id: string;
  name: string;
  description: string;
  type: 'eligibility' | 'pricing' | 'sla' | 'compliance' | 'workflow';
  condition: string; // JSON string or expression
  action: string; // JSON string or expression
  priority: number;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export const systemService = {
  /**
   * Get system configuration
   */
  async getConfig(): Promise<SystemConfig> {
    const response = await apiClient.get('/api/admin/system/config');
    return response.data;
  },

  /**
   * Update system configuration
   */
  async updateConfig(config: Partial<SystemConfig>): Promise<SystemConfig> {
    const response = await apiClient.put('/api/admin/system/config', config);
    return response.data;
  },

  /**
   * Get all feature toggles
   */
  async getFeatureToggles(): Promise<FeatureToggle[]> {
    const response = await apiClient.get('/api/admin/system/features');
    return response.data;
  },

  /**
   * Update a feature toggle
   */
  async updateFeatureToggle(featureId: string, enabled: boolean): Promise<FeatureToggle> {
    const response = await apiClient.put(`/api/admin/system/features/${featureId}`, { enabled });
    return response.data;
  },

  /**
   * Get country controls
   */
  async getCountryControls(): Promise<CountryControl[]> {
    const response = await apiClient.get('/api/admin/system/countries');
    return response.data;
  },

  /**
   * Update country control
   */
  async updateCountryControl(
    countryCode: string,
    control: Partial<CountryControl>
  ): Promise<CountryControl> {
    const response = await apiClient.put(`/api/admin/system/countries/${countryCode}`, control);
    return response.data;
  },

  /**
   * Get treatment controls
   */
  async getTreatmentControls(): Promise<TreatmentControl[]> {
    const response = await apiClient.get('/api/admin/system/treatments');
    return response.data;
  },

  /**
   * Update treatment control
   */
  async updateTreatmentControl(
    treatmentId: string,
    control: Partial<TreatmentControl>
  ): Promise<TreatmentControl> {
    const response = await apiClient.put(`/api/admin/system/treatments/${treatmentId}`, control);
    return response.data;
  },

  /**
   * Get all policy rules
   */
  async getPolicyRules(): Promise<PolicyRule[]> {
    const response = await apiClient.get('/api/admin/system/policies');
    return response.data;
  },

  /**
   * Get a single policy rule
   */
  async getPolicyRule(ruleId: string): Promise<PolicyRule> {
    const response = await apiClient.get(`/api/admin/system/policies/${ruleId}`);
    return response.data;
  },

  /**
   * Create a new policy rule
   */
  async createPolicyRule(rule: Omit<PolicyRule, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'>): Promise<PolicyRule> {
    const response = await apiClient.post('/api/admin/system/policies', rule);
    return response.data;
  },

  /**
   * Update a policy rule
   */
  async updatePolicyRule(ruleId: string, rule: Partial<PolicyRule>): Promise<PolicyRule> {
    const response = await apiClient.put(`/api/admin/system/policies/${ruleId}`, rule);
    return response.data;
  },

  /**
   * Delete a policy rule
   */
  async deletePolicyRule(ruleId: string): Promise<void> {
    await apiClient.delete(`/api/admin/system/policies/${ruleId}`);
  },

  /**
   * Test a policy rule
   */
  async testPolicyRule(ruleId: string, testData: any): Promise<any> {
    const response = await apiClient.post(`/api/admin/system/policies/${ruleId}/test`, testData);
    return response.data;
  },
};
