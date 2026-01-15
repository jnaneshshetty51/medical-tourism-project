/**
 * API Authentication Helper
 * Integrates NextAuth with Express backend JWT tokens
 */

import { signIn, signOut, useSession } from 'next-auth/react';
import { apiClient, setAuthToken, clearAuthToken } from './api-client';

interface LoginCredentials {
    email: string;
    password: string;
}

interface LoginResponse {
    token: string;
    user: {
        id: string;
        email: string;
        role: string;
    };
}

/**
 * Login to Express backend and store token
 * Also signs in to NextAuth for session management
 */
export async function loginToApi(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
        // Login to Express backend
        const response = await apiClient.post<LoginResponse>(
            '/api/auth/login',
            credentials,
            { skipAuth: true }
        );

        // Store token
        if (response.token) {
            setAuthToken(response.token);
        }

        // Also sign in to NextAuth for session management
        await signIn('credentials', {
            email: credentials.email,
            password: credentials.password,
            redirect: false,
        });

        return response;
    } catch (error) {
        clearAuthToken();
        throw error;
    }
}

/**
 * Logout from both Express backend and NextAuth
 */
export async function logoutFromApi(): Promise<void> {
    try {
        // Clear token
        clearAuthToken();

        // Sign out from NextAuth
        await signOut({ redirect: false });
    } catch (error) {
        console.error('Error during logout:', error);
        // Still clear token even if signOut fails
        clearAuthToken();
    }
}

/**
 * Get current user from Express backend
 */
export async function getCurrentUser() {
    return apiClient.get('/api/auth/me');
}

/**
 * Hook to get API client with automatic token management
 * Use this in React components instead of direct apiClient
 */
export function useApiAuth() {
    const { data: session, status } = useSession();

    // If we have a NextAuth session but no API token, we might need to get one
    // This is a simplified approach - in production you might want to exchange
    // NextAuth session for API token
    const getToken = (): string | null => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('api_token') || sessionStorage.getItem('api_token');
        }
        return null;
    };

    return {
        apiClient,
        session,
        isAuthenticated: status === 'authenticated' && !!getToken(),
        login: loginToApi,
        logout: logoutFromApi,
        getCurrentUser,
    };
}
