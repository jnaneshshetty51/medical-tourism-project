/**
 * Patient App - Route Constants
 * 
 * Centralized route definitions to prevent path mismatches.
 * Always use these constants instead of hardcoded strings.
 * 
 * Expo Router Golden Rule: Navigation paths must exactly match the file-system tree.
 */

export const ROUTES = {
  // Main Tabs
  JOURNEY: '/(tabs)/journey',
  RECORDS: '/(tabs)/records',
  HELP: '/(tabs)/help',
  
  // Help & Profile Routes
  HELP_PROFILE: '/(tabs)/help/profile',
  HELP_PROFILE_EDIT: '/(tabs)/help/profile/edit',
  HELP_PROFILE_MEDICAL: '/(tabs)/help/profile/medical',
  HELP_PROFILE_REPORTS: '/(tabs)/help/profile/reports',
  HELP_PROFILE_LEGAL: '/(tabs)/help/profile/legal',
  HELP_PROFILE_LEGAL_DETAIL: (id: string) => `/(tabs)/help/profile/legal/${id}`,
  
  // Help Sub-screens
  HELP_SETTINGS: '/(tabs)/help/settings',
  HELP_NOTIFICATIONS: '/(tabs)/help/notifications',
  HELP_MESSAGES: '/(tabs)/help/messages',
  HELP_MESSAGES_DETAIL: (id: string) => `/(tabs)/help/messages/${id}`,
  HELP_MESSAGES_SEARCH: '/(tabs)/help/messages/search',
  
  // Journey & Cases
  JOURNEY_CASE_LIST: '/(tabs)/journey/case',
  JOURNEY_CASE_NEW: '/(tabs)/journey/case/new',
  JOURNEY_CASE_DETAIL: (id: string) => `/(tabs)/journey/case/${id}`,
  JOURNEY_CASE_DOCUMENTS: (id: string) => `/(tabs)/journey/case/${id}/documents`,
  JOURNEY_CASE_MESSAGES: (id: string) => `/(tabs)/journey/case/${id}/messages`,
  JOURNEY_CASE_TIMELINE: (id: string) => `/(tabs)/journey/case/${id}/timeline`,
  JOURNEY_CASE_TREATMENT: (id: string) => `/(tabs)/journey/case/${id}/treatment`,
  JOURNEY_CASE_TRAVEL: (id: string) => `/(tabs)/journey/case/${id}/travel`,
  JOURNEY_CASE_DISCHARGE: (id: string) => `/(tabs)/journey/case/${id}/discharge`,
  JOURNEY_CASE_FOLLOW_UP: (id: string) => `/(tabs)/journey/case/${id}/follow_up`,
  JOURNEY_CASE_DOCTOR: (id: string) => `/(tabs)/journey/case/${id}/doctor`,
  JOURNEY_CASE_HOSPITAL: (id: string) => `/(tabs)/journey/case/${id}/hospital`,
  JOURNEY_CASE_OPINION: (id: string) => `/(tabs)/journey/case/${id}/opinion`,
  
  // Case Appointments
  JOURNEY_CASE_APPOINTMENTS: (id: string) => `/(tabs)/journey/case/${id}/appointments`,
  JOURNEY_CASE_APPOINTMENTS_NEW: (id: string) => `/(tabs)/journey/case/${id}/appointments/new`,
  JOURNEY_CASE_APPOINTMENTS_SLOTS: (id: string) => `/(tabs)/journey/case/${id}/appointments/slots`,
  JOURNEY_CASE_APPOINTMENT_DETAIL: (id: string, appointmentId: string) => 
    `/(tabs)/journey/case/${id}/appointments/${appointmentId}`,
  JOURNEY_CASE_APPOINTMENT_RESCHEDULE: (id: string, appointmentId: string) => 
    `/(tabs)/journey/case/${id}/appointments/${appointmentId}/reschedule`,
  
  // Case Payments
  JOURNEY_CASE_PAYMENTS: (id: string) => `/(tabs)/journey/case/${id}/payments`,
  JOURNEY_CASE_PAYMENTS_NEW: (id: string) => `/(tabs)/journey/case/${id}/payments/new`,
  JOURNEY_CASE_PAYMENT_DETAIL: (id: string, paymentId: string) => 
    `/(tabs)/journey/case/${id}/payments/${paymentId}`,
  
  // Case Quotes
  JOURNEY_CASE_QUOTES: (id: string) => `/(tabs)/journey/case/${id}/quotes`,
  JOURNEY_CASE_QUOTES_COMPARE: (id: string) => `/(tabs)/journey/case/${id}/quotes/compare`,
  JOURNEY_CASE_QUOTE_DETAIL: (id: string, quoteId: string) => 
    `/(tabs)/journey/case/${id}/quotes/${quoteId}`,
  
  // Case Travel
  JOURNEY_CASE_TRAVEL_REQUESTS: (id: string) => `/(tabs)/journey/case/${id}/travel/requests`,
  
  // Auth Routes
  AUTH_LOGIN: '/(auth)/login',
  AUTH_REGISTER: '/(auth)/register',
  AUTH_FORGOT_PASSWORD: '/(auth)/forgot-password',
  AUTH_VERIFY_OTP: '/(auth)/verify-otp',
  AUTH_VERIFY_EMAIL: '/(auth)/verify-email',
  AUTH_PROFILE_SETUP: '/(auth)/profile-setup',
  AUTH_TERMS_CONSENT: '/(auth)/terms-consent',
  
  // Onboarding Routes
  ONBOARDING_SPLASH: '/(onboarding)/splash',
  ONBOARDING_ENTRY: '/(onboarding)/entry',
  ONBOARDING_INTRO: '/(onboarding)/intro',
  ONBOARDING_WELCOME: '/(onboarding)/welcome',
  ONBOARDING_LANGUAGE: '/(onboarding)/language',
  ONBOARDING_COUNTRY: '/(onboarding)/country',
} as const;

/**
 * Type-safe route helper
 * Usage: ROUTES.HELP_PROFILE_LEGAL_DETAIL('123')
 */
export type RoutePath = 
  | typeof ROUTES[keyof typeof ROUTES]
  | ReturnType<typeof ROUTES[keyof typeof ROUTES]>;
