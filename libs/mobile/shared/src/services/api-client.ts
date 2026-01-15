/**
 * Shared API Client for Mobile Apps
 * Base client that all mobile apps can use
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
// @ts-ignore
import * as SecureStore from 'expo-secure-store';

export interface ApiClientConfig {
  baseURL: string;
  timeout?: number;
}

export function createApiClient(config: ApiClientConfig): AxiosInstance {
  const apiClient: AxiosInstance = axios.create({
    baseURL: config.baseURL,
    timeout: config.timeout || 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor - Add auth token
  apiClient.interceptors.request.use(
    async (axiosConfig: InternalAxiosRequestConfig) => {
      try {
        const token = await SecureStore.getItemAsync('auth_token');
        if (token && axiosConfig.headers) {
          axiosConfig.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        console.error('Error getting auth token:', error);
      }
      return axiosConfig;
    },
    (error: AxiosError) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor - Handle errors
  apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      if (error.response?.status === 401) {
        try {
          await SecureStore.deleteItemAsync('auth_token');
          await SecureStore.deleteItemAsync('user');
        } catch (storageError) {
          console.error('Error clearing auth data:', storageError);
        }
      }

      // Handle network errors
      if (!error.response) {
        if (error.code === 'ECONNABORTED') {
          return Promise.reject({
            message: 'Request timeout. Please check your connection and try again.',
            code: 'TIMEOUT_ERROR',
          });
        }
        if (error.message === 'Network Error' || error.code === 'ERR_NETWORK') {
          return Promise.reject({
            message: 'Network error. Please check your internet connection.',
            code: 'NETWORK_ERROR',
          });
        }
        return Promise.reject({
          message: 'Unable to connect to server. Please check your connection.',
          code: 'CONNECTION_ERROR',
        });
      }

      // Extract error message from response
      const errorData = error.response.data as any;
      let errorMessage = 'An error occurred';

      if (errorData?.error) {
        errorMessage = errorData.error;
      } else if (errorData?.message) {
        errorMessage = errorData.message;
      } else if (typeof errorData === 'string') {
        errorMessage = errorData;
      }

      const apiError = {
        message: errorMessage,
        status: error.response.status,
        data: error.response.data,
        code: error.code || 'API_ERROR',
      };

      return Promise.reject(apiError);
    }
  );

  return apiClient;
}
