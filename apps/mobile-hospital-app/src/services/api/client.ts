/**
 * Hospital App API Client
 */

import { createApiClient } from '@medical-tourism-project/mobile-shared';
import { config } from '../../config/env';

const apiClient = createApiClient({
  baseURL: config.API_BASE_URL,
  timeout: 30000,
});

export default apiClient;
