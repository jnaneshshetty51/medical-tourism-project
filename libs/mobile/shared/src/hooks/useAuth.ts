/**
 * Shared Auth Hook for Mobile Apps
 */

import { useCallback } from 'react';
// @ts-ignore
import * as SecureStore from 'expo-secure-store';
import { ROLES } from '@medical-tourism-project/shared-constants';

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: typeof ROLES[keyof typeof ROLES];
  emailVerified: Date | null;
  profileCompleted: boolean | null;
  preferredLanguage: string | null;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export function useAuth() {
  const getToken = useCallback(async (): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync('auth_token');
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }, []);

  const getUser = useCallback(async (): Promise<User | null> => {
    try {
      const userStr = await SecureStore.getItemAsync('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }, []);

  const setAuth = useCallback(async (user: User, token: string): Promise<void> => {
    try {
      await SecureStore.setItemAsync('auth_token', token);
      await SecureStore.setItemAsync('user', JSON.stringify(user));
    } catch (error) {
      console.error('Error setting auth:', error);
      throw error;
    }
  }, []);

  const clearAuth = useCallback(async (): Promise<void> => {
    try {
      await SecureStore.deleteItemAsync('auth_token');
      await SecureStore.deleteItemAsync('user');
    } catch (error) {
      console.error('Error clearing auth:', error);
    }
  }, []);

  const checkAuth = useCallback(async (): Promise<AuthState> => {
    const token = await getToken();
    const user = await getUser();

    return {
      user,
      token,
      isAuthenticated: !!token && !!user,
    };
  }, [getToken, getUser]);

  return {
    getToken,
    getUser,
    setAuth,
    clearAuth,
    checkAuth,
  };
}
