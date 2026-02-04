import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { config } from '../config/env';
import { useAuthStore } from '../store/authStore';
import { categorizeError, ApiError, requiresAuth } from './errorHandler';

const apiClient = axios.create({
    baseURL: config.API_BASE_URL,
    timeout: 30000,
});

// Request interceptor - Add auth token
apiClient.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
        const token = useAuthStore.getState().token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - Handle errors globally
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error: AxiosError) => {
        const apiError = categorizeError(error);

        // Handle authentication errors - could trigger logout here
        if (requiresAuth(apiError)) {
            // Optionally clear auth state and redirect to login
            // This can be handled by the app's auth flow
            const authStore = useAuthStore.getState();
            if (authStore.logout) {
                // Only logout if we're not already on the login screen
                // This prevents infinite loops
                console.warn('Authentication failed, user may need to re-login');
            }
        }

        // Return categorized error for services to handle
        return Promise.reject(apiError);
    }
);

export default apiClient;
