/**
 * Environment configuration
 *
 * Set EXPO_PUBLIC_API_URL in your .env file (or EAS environment) before building.
 * Example .env:
 *   EXPO_PUBLIC_API_URL=https://api.yourdomain.com
 *
 * For local development:
 *   EXPO_PUBLIC_API_URL=http://localhost:3001 npx expo start
 */

const apiUrl = process.env.EXPO_PUBLIC_API_URL;

if (!apiUrl && process.env.EXPO_PUBLIC_ENV === 'production') {
  console.error('[Config] EXPO_PUBLIC_API_URL is not set. Production builds require a real API URL.');
}

export const config = {
  API_BASE_URL: apiUrl || 'http://localhost:3000',
  ENVIRONMENT: process.env.EXPO_PUBLIC_ENV || 'development',
  APP_NAME: process.env.EXPO_PUBLIC_APP_NAME || 'AstraVeda Global Care - Hospital Portal',
  APP_VERSION: process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
} as const;

export default config;
