/**
 * API Client for Express Backend
 * Centralized API client that points to the Express backend instead of Next.js API routes
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface RequestOptions extends RequestInit {
    params?: Record<string, string | number | boolean>;
    skipAuth?: boolean;
}

class ApiClient {
    private baseUrl: string;
    private getAuthToken: () => string | null;

    constructor(baseUrl: string, getAuthToken: () => string | null) {
        this.baseUrl = baseUrl;
        this.getAuthToken = getAuthToken;
    }

    private buildUrl(endpoint: string, params?: Record<string, string | number | boolean>): string {
        const url = new URL(endpoint, this.baseUrl);
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                url.searchParams.append(key, String(value));
            });
        }
        return url.toString();
    }

    private async request<T>(
        endpoint: string,
        options: RequestOptions = {}
    ): Promise<T> {
        const { params, skipAuth = false, headers = {}, ...fetchOptions } = options;

        const url = this.buildUrl(endpoint, params);

        const requestHeaders: HeadersInit = {
            'Content-Type': 'application/json',
            ...headers,
        };

        // Add auth token if available and not skipped
        if (!skipAuth) {
            const token = this.getAuthToken();
            if (token) {
                (requestHeaders as any)['Authorization'] = `Bearer ${token}`;
            }
        }

        try {
            const response = await fetch(url, {
                ...fetchOptions,
                headers: requestHeaders,
                credentials: 'include',
            });

            // Handle non-JSON responses
            const contentType = response.headers.get('content-type');
            if (!contentType?.includes('application/json')) {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                return (await response.text()) as T;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || data.message || `HTTP ${response.status}`);
            }

            return data;
        } catch (error) {
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Network error occurred');
        }
    }

    // GET request
    async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, { ...options, method: 'GET' });
    }

    // POST request
    async post<T>(endpoint: string, body?: any, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'POST',
            body: body ? JSON.stringify(body) : undefined,
        });
    }

    // PUT request
    async put<T>(endpoint: string, body?: any, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'PUT',
            body: body ? JSON.stringify(body) : undefined,
        });
    }

    // PATCH request
    async patch<T>(endpoint: string, body?: any, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'PATCH',
            body: body ? JSON.stringify(body) : undefined,
        });
    }

    // DELETE request
    async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, { ...options, method: 'DELETE' });
    }

    // Upload file (multipart/form-data)
    async upload<T>(
        endpoint: string,
        formData: FormData,
        options?: RequestOptions
    ): Promise<T> {
        const { skipAuth = false, headers = {}, ...fetchOptions } = options || {};

        const url = this.buildUrl(endpoint);

        const requestHeaders: HeadersInit = {
            ...headers,
        };

        // Don't set Content-Type for FormData, browser will set it with boundary
        delete (requestHeaders as any)['Content-Type'];

        // Add auth token if available
        if (!skipAuth) {
            const token = this.getAuthToken();
            if (token) {
                (requestHeaders as any)['Authorization'] = `Bearer ${token}`;
            }
        }

        try {
            const response = await fetch(url, {
                ...fetchOptions,
                method: 'POST',
                headers: requestHeaders,
                body: formData,
                credentials: 'include',
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || data.message || `HTTP ${response.status}`);
            }

            return data;
        } catch (error) {
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Network error occurred');
        }
    }
}

// Get auth token from session (NextAuth)
// This will be called from React components that have access to NextAuth session
export function getAuthToken(): string | null {
    if (typeof window !== 'undefined') {
        // Try to get from localStorage or session storage
        // The token will be set after login via the Express backend
        return localStorage.getItem('api_token') || sessionStorage.getItem('api_token');
    }
    return null;
}

// Hook to use API client with NextAuth session
// This should be used in React components
export function useApiClient() {
    // In a real implementation, you would use useSession from next-auth/react
    // and get the token from the session
    // For now, we'll use the localStorage approach
    return apiClient;
}

// Create API client instance
export const apiClient = new ApiClient(API_BASE_URL, getAuthToken);

// Helper function to set auth token (called after login)
export function setAuthToken(token: string): void {
    if (typeof window !== 'undefined') {
        localStorage.setItem('api_token', token);
    }
}

// Helper function to clear auth token (called on logout)
export function clearAuthToken(): void {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('api_token');
        sessionStorage.removeItem('api_token');
    }
}

// Export default for convenience
export default apiClient;

// Helper function to get API base URL
export function getApiBaseUrl(): string {
    return API_BASE_URL;
}

// Helper function to build full API URL (for use with fetch/EventSource)
export function buildApiUrl(endpoint: string): string {
    // Remove leading slash if present to avoid double slashes
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
    return `${API_BASE_URL}/${cleanEndpoint}`;
}
