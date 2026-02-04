import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

interface AuthState {
    user: any | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    setAuth: (user: any, token: string) => void;
    clearAuth: () => void;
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
            if (token) {
                // In a real app, verify token with backend
                set({ token, isAuthenticated: true, isLoading: false });
            } else {
                set({ isAuthenticated: false, isLoading: false });
            }
        } catch (error) {
            set({ isAuthenticated: false, isLoading: false });
        }
    },
}));
