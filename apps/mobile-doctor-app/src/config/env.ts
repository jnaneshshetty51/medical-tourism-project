/**
 * Environment configuration
 */

// Helper to get the API base URL
// For iOS Simulator and Android Emulator: use localhost
// For physical devices: use your machine's local IP address (e.g., http://192.168.1.X:3001)
// Set EXPO_PUBLIC_API_URL environment variable to override
function getApiBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  
  // Default to localhost for development (works with simulators/emulators)
  // For physical devices, you'll need to set EXPO_PUBLIC_API_URL to your machine's IP
  // Common IPs: 192.168.1.2, 192.168.0.X, 10.0.2.2 (Android emulator)
  return 'http://localhost:3000';
}

export const config = {
  API_BASE_URL: getApiBaseUrl(),
  ENVIRONMENT: process.env.EXPO_PUBLIC_ENV || 'development',
  APP_NAME: process.env.EXPO_PUBLIC_APP_NAME || 'Medical Tourism - Doctor',
  APP_VERSION: process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
} as const;

export default config;
