/**
 * Admin App - Authentication Store with Role-Based Access
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { AdminRole, getRolePermissions, RolePermissions } from '../config/roles';

export interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  role: AdminRole;
  permissions: RolePermissions;
}

interface AuthState {
  user: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
  hasPermission: (permission: keyof RolePermissions) => boolean;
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
      isLoading: true, // start true — index.tsx waits for checkAuth() to validate with server
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          if (!email || !password) {
            const error = new Error('Email and password are required');
            set({
              isLoading: false,
              error: error.message,
              isAuthenticated: false,
            });
            throw error;
          }

          // Import auth service
          const { authService } = await import('../services/api/auth');
          const response = await authService.login({ email, password });

          // Validate admin role
          const validRoles = Object.values(AdminRole);
          if (!validRoles.includes(response.user.role)) {
            throw new Error('Invalid admin role. Access denied.');
          }

          const permissions = getRolePermissions(response.user.role);
          const user: AdminUser = {
            ...response.user,
            permissions,
          };

          await SecureStore.setItemAsync('auth_token', response.token);
          await SecureStore.setItemAsync('user', JSON.stringify(user));

          set({
            user,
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

          if (!token) {
            set({ user: null, token: null, isAuthenticated: false, isLoading: false });
            return;
          }

          // Validate the token against the server — never trust local storage alone
          try {
            const { authService } = await import('../services/api/auth');
            const data = await authService.getCurrentUser();
            const serverUser = data.user;

            // Ensure the stored session is still an admin role
            const validRoles = Object.values(AdminRole);
            if (!serverUser || !validRoles.includes(serverUser.role)) {
              await get().logout();
              return;
            }

            const permissions = getRolePermissions(serverUser.role as AdminRole);
            const user: AdminUser = { ...serverUser, permissions };

            // Refresh SecureStore with latest server data
            await SecureStore.setItemAsync('user', JSON.stringify(user));

            set({ user, token, isAuthenticated: true, isLoading: false });
          } catch {
            // Token rejected by server (expired / revoked) — force logout
            await get().logout();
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

      hasPermission: (permission: keyof RolePermissions): boolean => {
        const { user } = get();
        if (!user) return false;
        return user.permissions[permission] || false;
      },
    }),
    {
      name: 'admin-auth-storage',
      storage: createJSONStorage(() => secureStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
