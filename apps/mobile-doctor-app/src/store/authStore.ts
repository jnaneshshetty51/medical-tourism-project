/**
 * Doctor App - Authentication Store
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { authService, LoginRequest, LoginResponse } from '../services/api/auth';
import { ROLES } from '@medical-tourism-project/shared-constants';
import { enableBiometric } from '../lib/biometric';

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: typeof ROLES[keyof typeof ROLES];
  hasAcceptedDisclaimer?: boolean;
  lastComplianceAcknowledge?: string | Date;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
  acceptDisclaimer: () => void;
}

const secureStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(name);
    } catch (error) {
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
    (set, get) => ({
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

          // Validate doctor role — reject any other account type
          if (response.user.role !== ROLES.DOCTOR) {
            const error = new Error('Access denied. This app is for doctors only.');
            set({ isLoading: false, error: error.message, isAuthenticated: false });
            throw error;
          }

          // Store token and user securely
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

      checkAuth: async () => {
        set({ isLoading: true });
        try {
          const token = await SecureStore.getItemAsync('auth_token');
          const userStr = await SecureStore.getItemAsync('user');

          if (token && userStr) {
            try {
              const user = JSON.parse(userStr);
              set({ user, token, isAuthenticated: true });

              // Verify token is still valid with server
              try {
                await authService.getCurrentUser();
              } catch (error: any) {
                console.error('Token validation failed:', error?.message);
                await get().logout();
              }
            } catch (parseError) {
              console.error('Error parsing user data:', parseError);
              await get().logout();
            }
          } else {
            set({ user: null, token: null, isAuthenticated: false });
          }
        } catch (error) {
          console.error('Error checking auth:', error);
          await get().logout();
        } finally {
          set({ isLoading: false });
        }
      },

      clearError: () => {
        set({ error: null });
      },
      acceptDisclaimer: () => {
        const currentUser = get().user;
        if (currentUser) {
          set({
            user: {
              ...currentUser,
              hasAcceptedDisclaimer: true,
              lastComplianceAcknowledge: new Date().toISOString()
            }
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => secureStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
