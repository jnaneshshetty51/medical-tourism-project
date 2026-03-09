import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import axios from 'axios';
import { config } from '../config/env';

interface AuthState {
    user: any | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    setAuth: (user: any, token: string) => Promise<void>;
    clearAuth: () => Promise<void>;
    checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,

    setAuth: async (user, token) => {
        await SecureStore.setItemAsync('user_token', token);
        set({ user, token, isAuthenticated: true, isLoading: false });
    },

    clearAuth: async () => {
        await SecureStore.deleteItemAsync('user_token');
        set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    },

    checkAuth: async () => {
        try {
            const token = await SecureStore.getItemAsync('user_token');
            if (!token) {
                set({ user: null, token: null, isAuthenticated: false, isLoading: false });
                return;
            }

            // Validate token against the server — never trust local storage alone
            try {
                const response = await axios.get(`${config.API_BASE_URL}/api/auth/me`, {
                    headers: { Authorization: `Bearer ${token}` },
                    timeout: 10000,
                });
                const serverUser = response.data?.user;
                if (!serverUser) throw new Error('No user data in response');
                set({ user: serverUser, token, isAuthenticated: true, isLoading: false });
            } catch {
                // Token rejected by server (expired / revoked) — force clear
                await SecureStore.deleteItemAsync('user_token');
                set({ user: null, token: null, isAuthenticated: false, isLoading: false });
            }
        } catch (error) {
            set({ user: null, token: null, isAuthenticated: false, isLoading: false });
        }
    },
}));
