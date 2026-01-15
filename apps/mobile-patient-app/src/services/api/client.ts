/**
 * API Client for Patient App
 * Uses shared API client factory
 */

import { createApiClient } from '@medical-tourism-project/mobile-shared';
import { config } from '../../config/env';

// Create API client using shared factory
const apiClient = createApiClient({
  baseURL: config.API_BASE_URL,
  timeout: 30000,
});

export default apiClient;
