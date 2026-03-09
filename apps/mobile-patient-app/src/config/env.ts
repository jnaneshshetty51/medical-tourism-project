/**
 * Environment configuration
 *
 * Uses localhost:3001 by default for development.
 * The backend API should be running on http://localhost:3001
 *
 * To override, set EXPO_PUBLIC_API_URL environment variable:
 * EXPO_PUBLIC_API_URL=http://localhost:3001 npx expo start
 *
 * For physical devices, use your machine's local IP address:
 * EXPO_PUBLIC_API_URL=http://192.168.1.X:3001 npx expo start
 */

declare const process: { env: Record<string, string | undefined> };

export const config = {
    // API base URL - defaults to localhost:3001
    API_BASE_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000',
    ENVIRONMENT: process.env.EXPO_PUBLIC_ENV || 'development',
    APP_NAME: process.env.EXPO_PUBLIC_APP_NAME || 'AstraVeda Global Care - Patient Portal',
    APP_VERSION: process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
} as const;
