/**
 * Hospital App API Client
 */

import { createApiClient } from '@medical-tourism-project/mobile-shared';
import { config } from '../../config/env';
import { useAuthStore } from '../../store/authStore';

const apiClient = createApiClient({
  baseURL: config.API_BASE_URL,
  timeout: 30000,
});

// Additional response interceptor: reset Zustand auth state on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error?.status === 401 || error?.response?.status === 401) {
      await useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export default apiClient;
