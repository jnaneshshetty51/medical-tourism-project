/**
 * Authentication API Service
 */

import { apiClient } from './client';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export const authService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/api/auth/login', {
      email,
      password,
    });
    apiClient.setToken(response.token);
    return response;
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/api/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      apiClient.setToken(null);
    }
  },

  getCurrentUser: async (): Promise<User> => {
    return apiClient.get<User>('/api/auth/me');
  },

  refreshToken: async (): Promise<{ token: string }> => {
    const response = await apiClient.post<{ token: string }>('/api/auth/refresh');
    apiClient.setToken(response.token);
    return response;
  },
};
