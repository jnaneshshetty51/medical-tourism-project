/**
 * Hospital App - Authentication API Service
 */

import apiClient from './client';
import { ROLES } from '@medical-tourism-project/shared-constants';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    name: string | null;
    role: typeof ROLES[keyof typeof ROLES];
  };
  token: string;
}

export const authService = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    try {
      const response = await apiClient.post<LoginResponse>('/api/auth/login', credentials);
      
      if (!response || !response.data) {
        throw new Error('Invalid response from server');
      }

      if (!response.data.token || !response.data.user) {
        throw new Error('Missing authentication data in response');
      }

      return response.data;
    } catch (error: any) {
      // Re-throw with better error message if needed
      if (error.message) {
        throw error;
      }
      throw new Error('Login failed. Please try again.');
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await apiClient.get('/api/auth/me');
      
      if (!response || !response.data) {
        throw new Error('Invalid response from server');
      }

      return response.data;
    } catch (error: any) {
      // Re-throw the error so it can be handled by the caller
      throw error;
    }
  },
};
