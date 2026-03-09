/**
 * Admin App - Authentication API Service
 */

import apiClient from './client';
import { AdminRole } from '../../config/roles';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    name: string | null;
    role: AdminRole;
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

      // Validate admin role
      const validRoles = Object.values(AdminRole);
      if (!validRoles.includes(response.data.user.role)) {
        throw new Error('Access denied. This portal is for admin users only.');
      }

      return response.data;
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Invalid email or password');
      }
      if (error.message) {
        throw error;
      }
      throw new Error('Login failed. Please try again.');
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await apiClient.get('/api/auth/me');
      return response.data;
    } catch (error: any) {
      throw new Error('Session expired. Please login again.');
    }
  },

  logout: async () => {
    // Server-side logout not required for JWT — just clear local token
  },
};
