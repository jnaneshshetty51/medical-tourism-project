/**
 * Premium Theme Colors - Matching Website Theme
 * Healthcare Professional Design System
 */

export const colors = {
  // Primary Healthcare Colors
  primary: {
    DEFAULT: '#11766e',
    light: '#14b8a6',
    dark: '#0d5d56',
    hover: '#0f6b63',
    subtle: 'rgba(17, 118, 110, 0.08)',
    border: 'rgba(17, 118, 110, 0.12)',
    borderHover: 'rgba(17, 118, 110, 0.24)',
  },

  // Secondary Accent
  secondary: {
    DEFAULT: '#f7b32b',
    light: '#f9c55a',
    dark: '#d99a1c',
  },

  // Hospital Accent
  hospital: {
    DEFAULT: '#0D9488',
    light: '#14b8a6',
    dark: '#0d5d56',
  },

  // Background Colors
  background: {
    primary: '#ffffff',
    secondary: '#f8fafc',
    tertiary: '#f1f5f9',
  },

  // Text Colors
  text: {
    primary: '#0f172a',
    secondary: '#475569',
    tertiary: '#64748b',
    muted: '#94a3b8',
    inverse: '#ffffff',
  },

  // Status Colors
  status: {
    success: '#16A34A',
    successLight: '#dcfce7',
    warning: '#D97706',
    warningLight: '#fef3c7',
    error: '#DC2626',
    errorLight: '#fee2e2',
    info: '#2563EB',
    infoLight: '#dbeafe',
  },

  // Border Colors
  border: {
    DEFAULT: '#e2e8f0',
    light: '#f1f5f9',
    dark: '#cbd5e1',
  },

  // Neutral Grays
  gray: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
  },
} as const;

export type ColorName = keyof typeof colors;
