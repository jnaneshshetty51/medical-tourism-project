/**
 * Hospital App - System Controls API Service
 * Feature toggles and country/treatment-level controls
 */

import apiClient from './client';

export type FeatureToggleStatus = 'ENABLED' | 'DISABLED' | 'CONDITIONAL';

export interface FeatureToggle {
  id: string;
  key: string;
  name: string;
  description: string;
  category: 'FEATURE' | 'INTEGRATION' | 'PAYMENT' | 'COMMUNICATION' | 'ANALYTICS';
  status: FeatureToggleStatus;
  enabledByDefault: boolean;
  requiresRestart?: boolean;
  metadata?: {
    version?: string;
    dependencies?: string[];
    documentation?: string;
  };
}

export interface CountryControl {
  id: string;
  countryCode: string;
  countryName: string;
  enabled: boolean;
  features: {
    [featureKey: string]: boolean;
  };
  restrictions?: {
    treatments?: string[];
    paymentMethods?: string[];
    languages?: string[];
  };
  metadata?: {
    notes?: string;
    updatedBy?: string;
    updatedAt?: string;
  };
}

export interface TreatmentControl {
  id: string;
  treatmentId: string;
  treatmentName: string;
  category: string;
  enabled: boolean;
  availableCountries?: string[];
  restrictions?: {
    minAge?: number;
    maxAge?: number;
    requiredDocuments?: string[];
    prerequisites?: string[];
  };
  pricing?: {
    basePrice?: number;
    currency?: string;
    variablePricing?: boolean;
  };
  metadata?: {
    notes?: string;
    updatedBy?: string;
    updatedAt?: string;
  };
}

export interface SystemControlsResponse {
  featureToggles: FeatureToggle[];
  countryControls: CountryControl[];
  treatmentControls: TreatmentControl[];
}

export const systemControlsService = {
  getAll: async (): Promise<SystemControlsResponse> => {
    const response = await apiClient.get<SystemControlsResponse>('/api/hospital/system-controls');
    return response.data;
  },

  updateFeatureToggle: async (
    toggleId: string,
    status: FeatureToggleStatus
  ): Promise<FeatureToggle> => {
    const response = await apiClient.patch<FeatureToggle>(
      `/api/hospital/system-controls/feature-toggles/${toggleId}`,
      { status }
    );
    return response.data;
  },

  updateCountryControl: async (
    countryId: string,
    data: Partial<CountryControl>
  ): Promise<CountryControl> => {
    const response = await apiClient.patch<CountryControl>(
      `/api/hospital/system-controls/country-controls/${countryId}`,
      data
    );
    return response.data;
  },

  updateTreatmentControl: async (
    treatmentId: string,
    data: Partial<TreatmentControl>
  ): Promise<TreatmentControl> => {
    const response = await apiClient.patch<TreatmentControl>(
      `/api/hospital/system-controls/treatment-controls/${treatmentId}`,
      data
    );
    return response.data;
  },
};
