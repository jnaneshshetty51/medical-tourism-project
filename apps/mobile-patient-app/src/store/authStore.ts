/**
 * Authentication Store (Zustand)
 * Manages user authentication state
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
// Removed unused import
import { authService, LoginRequest, LoginResponse } from '../services/api/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import * as SecureStore from 'expo-secure-store';

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: typeof ROLES[keyof typeof ROLES];
  emailVerified: Date | null;
  profileCompleted: boolean | null;
  preferredLanguage: string | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  clearError: () => void;
  checkAuth: () => Promise<void>;
}

// Custom storage using SecureStore
const secureStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(name);
    } catch (error) {
      console.error('Error getting from secure storage:', error);
      return null;
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    try {
      await SecureStore.setItemAsync(name, value);
    } catch (error) {
      console.error('Error setting to secure storage:', error);
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await SecureStore.deleteItemAsync(name);
    } catch (error) {
      console.error('Error removing from secure storage:', error);
    }
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set: any, get: any) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials: LoginRequest) => {
        set({ isLoading: true, error: null });
        try {
          // Validate credentials before making request
          if (!credentials.email || !credentials.password) {
            const error = new Error('Email and password are required');
            set({
              isLoading: false,
              error: error.message,
              isAuthenticated: false,
            });
            throw error;
          }

          const response: LoginResponse = await authService.login(credentials);
          
          // Validate response
          if (!response || !response.token || !response.user) {
            const error = new Error('Invalid response from server');
            set({
              isLoading: false,
              error: error.message,
              isAuthenticated: false,
            });
            throw error;
          }

          // Store token securely
          await SecureStore.setItemAsync('auth_token', response.token);
          await SecureStore.setItemAsync('user', JSON.stringify(response.user));

          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          const errorMessage = error?.message || 'Login failed. Please try again.';
          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
          });
          throw error;
        }
      },

      logout: async () => {
        try {
          await SecureStore.deleteItemAsync('auth_token');
          await SecureStore.deleteItemAsync('user');
        } catch (error) {
          console.error('Error clearing storage:', error);
        }

        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      setUser: (user: User) => {
        set({ user });
      },

      setToken: (token: string) => {
        set({ token, isAuthenticated: true });
      },

      clearError: () => {
        set({ error: null });
      },

      checkAuth: async () => {
        try {
          const token = await SecureStore.getItemAsync('auth_token');
          const userStr = await SecureStore.getItemAsync('user');

          if (token && userStr) {
            try {
              const user = JSON.parse(userStr);
              set({
                user,
                token,
                isAuthenticated: true,
              });

              // Verify token is still valid by calling getCurrentUser
              try {
                await authService.getCurrentUser();
              } catch (error: any) {
                // Token is invalid or expired, clear auth
                console.log('Token validation failed:', error?.message);
                get().logout();
              }
            } catch (parseError) {
              // Invalid user data, clear auth
              console.error('Error parsing user data:', parseError);
              get().logout();
            }
          } else {
            // No token or user data, ensure logged out state
            set({
              user: null,
              token: null,
              isAuthenticated: false,
            });
          }
        } catch (error) {
          console.error('Error checking auth:', error);
          get().logout();
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => secureStorage),
      partialize: (state: AuthState) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
