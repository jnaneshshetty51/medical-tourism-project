/**
 * Environment configuration
 */

export const config = {
  // API_URL: 'https://weak-mice-turn.loca.lt', // Tunnel (Unstable)
  API_URL: process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.2:3001', // Local IP (Stable)
  API_BASE_URL: process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.2:3001', // Alias for consistency
  ENVIRONMENT: process.env.EXPO_PUBLIC_ENV || 'development',
  APP_NAME: process.env.EXPO_PUBLIC_APP_NAME || 'Medical Tourism',
  APP_VERSION: process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
} as const;

export default config;
