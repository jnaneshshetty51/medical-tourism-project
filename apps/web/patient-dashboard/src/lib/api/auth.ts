/**
 * Authentication API Service for Patient Dashboard
 */

import { apiClient } from './client';

export interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
  emailVerified?: boolean;
  profileCompleted?: boolean;
  preferredLanguage?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/api/auth/login', credentials);
    apiClient.setToken(response.token);
    
    // Store remember me preference
    if (credentials.rememberMe && typeof window !== 'undefined') {
      localStorage.setItem('remember_me', 'true');
    }
    
    return response;
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/api/auth/logout');
    } catch (error) {
      // Ignore errors on logout
    } finally {
      apiClient.setToken(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('remember_me');
      }
    }
  },

  getCurrentUser: async (): Promise<User> => {
    return apiClient.get<User>('/api/auth/me');
  },

  refreshToken: async (): Promise<string> => {
    const response = await apiClient.post<{ token: string }>('/api/auth/refresh');
    apiClient.setToken(response.token);
    return response.token;
  },

  register: async (data: {
    email: string;
    password: string;
    name?: string;
    country?: string;
  }): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/api/auth/register', data);
    apiClient.setToken(response.token);
    return response;
  },
};
