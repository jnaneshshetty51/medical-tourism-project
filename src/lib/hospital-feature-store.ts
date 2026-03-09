/**
 * In-memory store for per-hospital system-control overrides.
 * In production, replace with Redis or a dedicated DB table.
 */

export type FeatureToggleStatus = 'ENABLED' | 'DISABLED' | 'CONDITIONAL';

export interface FeatureToggleOverride {
  status: FeatureToggleStatus;
}

export interface TreatmentControlOverride {
  enabled: boolean;
  availableCountries?: string[];
}

export interface CountryControlOverride {
  enabled: boolean;
  features?: Record<string, boolean>;
}

// Module-level maps – shared across requests in the same Node.js process.
const featureOverrides = new Map<string, Map<string, FeatureToggleStatus>>();
const treatmentOverrides = new Map<string, Map<string, TreatmentControlOverride>>();
const countryOverrides = new Map<string, Map<string, CountryControlOverride>>();

// --- Feature toggles ---
export function getFeatureOverride(hospitalId: string, toggleId: string): FeatureToggleStatus | undefined {
  return featureOverrides.get(hospitalId)?.get(toggleId);
}

export function setFeatureOverride(hospitalId: string, toggleId: string, status: FeatureToggleStatus) {
  if (!featureOverrides.has(hospitalId)) {
    featureOverrides.set(hospitalId, new Map());
  }
  featureOverrides.get(hospitalId)!.set(toggleId, status);
}

// --- Treatment controls ---
export function getTreatmentOverride(hospitalId: string, treatmentId: string): TreatmentControlOverride | undefined {
  return treatmentOverrides.get(hospitalId)?.get(treatmentId);
}

export function setTreatmentOverride(hospitalId: string, treatmentId: string, data: TreatmentControlOverride) {
  if (!treatmentOverrides.has(hospitalId)) {
    treatmentOverrides.set(hospitalId, new Map());
  }
  treatmentOverrides.get(hospitalId)!.set(treatmentId, data);
}

// --- Country controls ---
export function getCountryOverride(hospitalId: string, countryId: string): CountryControlOverride | undefined {
  return countryOverrides.get(hospitalId)?.get(countryId);
}

export function setCountryOverride(hospitalId: string, countryId: string, data: CountryControlOverride) {
  if (!countryOverrides.has(hospitalId)) {
    countryOverrides.set(hospitalId, new Map());
  }
  countryOverrides.get(hospitalId)!.set(countryId, data);
}

// --- Default feature toggles definition (single source of truth) ---
export const DEFAULT_FEATURE_TOGGLES = [
  {
    id: 'patient-portal',
    key: 'PATIENT_PORTAL',
    name: 'Patient Portal',
    description: 'Enable patient self-service portal',
    category: 'FEATURE' as const,
    enabledByDefault: true,
    requiresRestart: false,
  },
  {
    id: 'video-consultations',
    key: 'VIDEO_CONSULTATIONS',
    name: 'Video Consultations',
    description: 'Enable video consultation feature',
    category: 'COMMUNICATION' as const,
    enabledByDefault: false,
    requiresRestart: false,
  },
  {
    id: 'stripe-payments',
    key: 'PAYMENT_GATEWAY_STRIPE',
    name: 'Stripe Payment Gateway',
    description: 'Enable Stripe payment processing',
    category: 'PAYMENT' as const,
    enabledByDefault: false,
    requiresRestart: true,
  },
  {
    id: 'advanced-analytics',
    key: 'ADVANCED_ANALYTICS',
    name: 'Advanced Analytics',
    description: 'Enable advanced analytics and reporting',
    category: 'ANALYTICS' as const,
    enabledByDefault: false,
    requiresRestart: false,
  },
  {
    id: 'whatsapp',
    key: 'WHATSAPP_INTEGRATION',
    name: 'WhatsApp Integration',
    description: 'Enable WhatsApp messaging integration',
    category: 'INTEGRATION' as const,
    enabledByDefault: false,
    requiresRestart: true,
  },
];

export function resolveFeatureToggle(
  hospitalId: string,
  toggle: (typeof DEFAULT_FEATURE_TOGGLES)[number]
) {
  const override = getFeatureOverride(hospitalId, toggle.id);
  const defaultStatus: FeatureToggleStatus = toggle.id === 'whatsapp' ? 'CONDITIONAL' : 'ENABLED';
  return {
    ...toggle,
    status: override ?? defaultStatus,
  };
}
