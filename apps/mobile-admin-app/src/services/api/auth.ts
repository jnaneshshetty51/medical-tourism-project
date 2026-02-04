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
      const response = await apiClient.post<LoginResponse>('/api/admin/auth/login', credentials);

      if (!response || !response.data) {
        throw new Error('Invalid response from server');
      }

      if (!response.data.token || !response.data.user) {
        throw new Error('Missing authentication data in response');
      }

      // Validate admin role
      const validRoles = Object.values(AdminRole);
      if (!validRoles.includes(response.data.user.role)) {
        throw new Error('Invalid admin role. Access denied.');
      }

      return response.data;
    } catch (error: any) {
      // Mock login fallback for development
      if (
        credentials.email === 'admin@astraveda.com' &&
        credentials.password === 'admin123'
      ) {
        console.warn('⚠️ Backend unreachable. Using MOCK login for development.');
        return {
          user: {
            id: 'mock-admin-id',
            email: 'admin@astraveda.com',
            name: 'Super Admin (Mock)',
            role: AdminRole.SUPER_ADMIN,
          },
          token: 'mock-jwt-token-' + Date.now(),
        };
      }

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
      const response = await apiClient.get('/api/admin/auth/me');
      return response.data;
    } catch (error: any) {
      throw new Error('Failed to get current user');
    }
  },

  logout: async () => {
    try {
      await apiClient.post('/api/admin/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    }
  },
};
