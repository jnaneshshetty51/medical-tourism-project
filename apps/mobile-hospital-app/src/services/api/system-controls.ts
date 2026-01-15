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
  /**
   * Get all system controls
   */
  getAll: async (): Promise<SystemControlsResponse> => {
    // const response = await apiClient.get<SystemControlsResponse>('/api/hospital/system-controls');
    // return response.data;

    // Mock Data
    return {
      featureToggles: [
        {
          id: '1',
          key: 'PATIENT_PORTAL',
          name: 'Patient Portal',
          description: 'Enable patient self-service portal',
          category: 'FEATURE',
          status: 'ENABLED',
          enabledByDefault: true,
          requiresRestart: false,
        },
        {
          id: '2',
          key: 'VIDEO_CONSULTATIONS',
          name: 'Video Consultations',
          description: 'Enable video consultation feature',
          category: 'COMMUNICATION',
          status: 'ENABLED',
          enabledByDefault: false,
          requiresRestart: false,
        },
        {
          id: '3',
          key: 'PAYMENT_GATEWAY_STRIPE',
          name: 'Stripe Payment Gateway',
          description: 'Enable Stripe payment processing',
          category: 'PAYMENT',
          status: 'ENABLED',
          enabledByDefault: false,
          requiresRestart: true,
        },
        {
          id: '4',
          key: 'AI_CHATBOT',
          name: 'AI Chatbot Support',
          description: 'Enable AI-powered chatbot for patient support',
          category: 'FEATURE',
          status: 'DISABLED',
          enabledByDefault: false,
          requiresRestart: false,
        },
        {
          id: '5',
          key: 'ADVANCED_ANALYTICS',
          name: 'Advanced Analytics',
          description: 'Enable advanced analytics and reporting',
          category: 'ANALYTICS',
          status: 'ENABLED',
          enabledByDefault: false,
          requiresRestart: false,
        },
        {
          id: '6',
          key: 'WHATSAPP_INTEGRATION',
          name: 'WhatsApp Integration',
          description: 'Enable WhatsApp messaging integration',
          category: 'INTEGRATION',
          status: 'CONDITIONAL',
          enabledByDefault: false,
          requiresRestart: true,
        },
      ],
      countryControls: [
        {
          id: '1',
          countryCode: 'IN',
          countryName: 'India',
          enabled: true,
          features: {
            PATIENT_PORTAL: true,
            VIDEO_CONSULTATIONS: true,
            PAYMENT_GATEWAY_STRIPE: true,
            AI_CHATBOT: false,
            ADVANCED_ANALYTICS: true,
            WHATSAPP_INTEGRATION: true,
          },
          restrictions: {
            paymentMethods: ['CREDIT_CARD', 'DEBIT_CARD', 'UPI', 'BANK_TRANSFER'],
            languages: ['en', 'hi'],
          },
          metadata: {
            updatedBy: 'Admin',
            updatedAt: new Date().toISOString(),
          },
        },
        {
          id: '2',
          countryCode: 'US',
          countryName: 'United States',
          enabled: true,
          features: {
            PATIENT_PORTAL: true,
            VIDEO_CONSULTATIONS: true,
            PAYMENT_GATEWAY_STRIPE: true,
            AI_CHATBOT: true,
            ADVANCED_ANALYTICS: true,
            WHATSAPP_INTEGRATION: false,
          },
          restrictions: {
            paymentMethods: ['CREDIT_CARD', 'DEBIT_CARD', 'PAYPAL'],
            languages: ['en'],
          },
          metadata: {
            updatedBy: 'Admin',
            updatedAt: new Date().toISOString(),
          },
        },
        {
          id: '3',
          countryCode: 'AE',
          countryName: 'United Arab Emirates',
          enabled: true,
          features: {
            PATIENT_PORTAL: true,
            VIDEO_CONSULTATIONS: true,
            PAYMENT_GATEWAY_STRIPE: true,
            AI_CHATBOT: false,
            ADVANCED_ANALYTICS: true,
            WHATSAPP_INTEGRATION: true,
          },
          restrictions: {
            paymentMethods: ['CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER'],
            languages: ['en', 'ar'],
          },
          metadata: {
            updatedBy: 'Admin',
            updatedAt: new Date().toISOString(),
          },
        },
      ],
      treatmentControls: [
        {
          id: '1',
          treatmentId: 'cardiac-surgery',
          treatmentName: 'Cardiac Surgery',
          category: 'SURGERY',
          enabled: true,
          availableCountries: ['IN', 'US', 'AE'],
          restrictions: {
            minAge: 18,
            requiredDocuments: ['MEDICAL_REPORT', 'ECG', 'BLOOD_TEST'],
            prerequisites: ['CARDIAC_CONSULTATION'],
          },
          pricing: {
            basePrice: 15000,
            currency: 'USD',
            variablePricing: true,
          },
          metadata: {
            updatedBy: 'Admin',
            updatedAt: new Date().toISOString(),
          },
        },
        {
          id: '2',
          treatmentId: 'dental-implant',
          treatmentName: 'Dental Implant',
          category: 'DENTAL',
          enabled: true,
          availableCountries: ['IN', 'US', 'AE'],
          restrictions: {
            minAge: 18,
            requiredDocuments: ['DENTAL_XRAY', 'MEDICAL_HISTORY'],
          },
          pricing: {
            basePrice: 2000,
            currency: 'USD',
            variablePricing: false,
          },
          metadata: {
            updatedBy: 'Admin',
            updatedAt: new Date().toISOString(),
          },
        },
        {
          id: '3',
          treatmentId: 'orthopedic-surgery',
          treatmentName: 'Orthopedic Surgery',
          category: 'SURGERY',
          enabled: true,
          availableCountries: ['IN', 'US'],
          restrictions: {
            minAge: 16,
            requiredDocuments: ['XRAY', 'MRI', 'MEDICAL_REPORT'],
          },
          pricing: {
            basePrice: 12000,
            currency: 'USD',
            variablePricing: true,
          },
          metadata: {
            updatedBy: 'Admin',
            updatedAt: new Date().toISOString(),
          },
        },
        {
          id: '4',
          treatmentId: 'cosmetic-surgery',
          treatmentName: 'Cosmetic Surgery',
          category: 'COSMETIC',
          enabled: false,
          availableCountries: [],
          restrictions: {
            minAge: 21,
            requiredDocuments: ['CONSULTATION_REPORT', 'PSYCHOLOGICAL_EVAL'],
          },
          pricing: {
            basePrice: 8000,
            currency: 'USD',
            variablePricing: true,
          },
          metadata: {
            notes: 'Currently disabled pending regulatory approval',
            updatedBy: 'Admin',
            updatedAt: new Date().toISOString(),
          },
        },
      ],
    };
  },

  /**
   * Update feature toggle
   */
  updateFeatureToggle: async (
    toggleId: string,
    status: FeatureToggleStatus
  ): Promise<FeatureToggle> => {
    // const response = await apiClient.patch(`/api/hospital/system-controls/feature-toggles/${toggleId}`, { status });
    // return response.data;

    // Mock Data
    const all = await systemControlsService.getAll();
    const toggle = all.featureToggles.find((t) => t.id === toggleId);
    if (!toggle) throw new Error('Feature toggle not found');

    return {
      ...toggle,
      status,
    };
  },

  /**
   * Update country control
   */
  updateCountryControl: async (
    countryId: string,
    data: Partial<CountryControl>
  ): Promise<CountryControl> => {
    // const response = await apiClient.patch(`/api/hospital/system-controls/country-controls/${countryId}`, data);
    // return response.data;

    // Mock Data
    const all = await systemControlsService.getAll();
    const country = all.countryControls.find((c) => c.id === countryId);
    if (!country) throw new Error('Country control not found');

    return {
      ...country,
      ...data,
      metadata: {
        ...country.metadata,
        updatedBy: 'Current User',
        updatedAt: new Date().toISOString(),
      },
    };
  },

  /**
   * Update treatment control
   */
  updateTreatmentControl: async (
    treatmentId: string,
    data: Partial<TreatmentControl>
  ): Promise<TreatmentControl> => {
    // const response = await apiClient.patch(`/api/hospital/system-controls/treatment-controls/${treatmentId}`, data);
    // return response.data;

    // Mock Data
    const all = await systemControlsService.getAll();
    const treatment = all.treatmentControls.find((t) => t.id === treatmentId);
    if (!treatment) throw new Error('Treatment control not found');

    return {
      ...treatment,
      ...data,
      metadata: {
        ...treatment.metadata,
        updatedBy: 'Current User',
        updatedAt: new Date().toISOString(),
      },
    };
  },
};
