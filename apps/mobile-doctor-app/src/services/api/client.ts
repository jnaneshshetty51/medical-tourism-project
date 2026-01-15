/**
 * Doctor App API Client
 */

import { createApiClient } from '@medical-tourism-project/mobile-shared';
import { config } from '../../config/env';
import { performanceService } from '../performance';

// Log the API URL in development for debugging
if (__DEV__) {
  console.log('🔗 API Base URL:', config.API_BASE_URL);
}

const apiClient = createApiClient({
  baseURL: config.API_BASE_URL,
  timeout: 30000,
});

// Add performance tracking interceptors
apiClient.interceptors.request.use(
  (config) => {
    // Store request start time
    (config as any).metadata = { startTime: Date.now() };
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    const startTime = (response.config as any).metadata?.startTime;
    if (startTime) {
      const responseTime = Date.now() - startTime;
      // Safely extract pathname from URL
      let pathname = 'unknown';
      try {
        const url = response.config.url || '';
        const baseURL = response.config.baseURL || '';
        if (url.startsWith('http')) {
          pathname = new URL(url).pathname;
        } else if (baseURL) {
          pathname = new URL(url, baseURL).pathname;
        } else {
          pathname = url.split('?')[0]; // Remove query params
        }
      } catch (e) {
        // Fallback to raw URL if parsing fails
        pathname = response.config.url?.split('?')[0] || 'unknown';
      }
      
      performanceService.trackNetworkRequest(
        pathname,
        response.config.method?.toUpperCase() || 'GET',
        responseTime,
        response.status
      );
    }
    return response;
  },
  (error) => {
    const startTime = (error.config as any)?.metadata?.startTime;
    if (startTime) {
      const responseTime = Date.now() - startTime;
      // Safely extract pathname from URL
      let pathname = 'unknown';
      try {
        const url = error.config?.url || '';
        const baseURL = error.config?.baseURL || '';
        if (url.startsWith('http')) {
          pathname = new URL(url).pathname;
        } else if (baseURL) {
          pathname = new URL(url, baseURL).pathname;
        } else {
          pathname = url.split('?')[0];
        }
      } catch (e) {
        pathname = error.config?.url?.split('?')[0] || 'unknown';
      }
      
      performanceService.trackNetworkRequest(
        pathname,
        error.config?.method?.toUpperCase() || 'GET',
        responseTime,
        error.response?.status,
        error.message
      );
    }
    return Promise.reject(error);
  }
);

export default apiClient;
