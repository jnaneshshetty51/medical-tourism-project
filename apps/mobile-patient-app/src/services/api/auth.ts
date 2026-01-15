/**
 * Authentication API Service
 */

import apiClient from './client';
import { ROLES } from '@medical-tourism-project/shared-constants';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    name: string | null;
    role: typeof ROLES[keyof typeof ROLES];
    emailVerified: Date | null;
    profileCompleted: boolean | null;
    preferredLanguage: string | null;
  };
  token: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role?: typeof ROLES[keyof typeof ROLES];
}

export interface RegisterResponse {
  message: string;
  user?: {
    id: string;
    email: string;
    name: string;
  };
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface VerifyEmailResponse {
  message: string;
}

export interface ResendVerificationRequest {
  email: string;
}

export interface ResendVerificationResponse {
  message: string;
}

export interface SendPhoneOTPRequest {
  phone: string;
  type?: 'signup' | 'login';
}

export interface SendPhoneOTPResponse {
  message: string;
  expiresIn?: number;
}

export interface VerifyPhoneOTPRequest {
  phone: string;
  code: string;
}

export interface VerifyPhoneOTPResponse {
  user: {
    id: string;
    email: string;
    name: string | null;
    role: typeof ROLES[keyof typeof ROLES];
    emailVerified: Date | null;
    profileCompleted: boolean | null;
    preferredLanguage: string | null;
  };
  token: string;
}

export const authService = {
  /**
   * Login user
   */
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    // MOCK LOGIN for specific test credentials to avoid network issues during demo
    if (credentials.email === 'patient@example.com' && credentials.password === 'Password123!') {
      console.log('Using MOCK login for test user');
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate delay
      return {
        token: 'mock-jwt-token-patient-123',
        user: {
          id: 'patient-123',
          email: 'patient@example.com',
          name: 'John Doe',
          role: 'PATIENT',
          emailVerified: new Date(),
          profileCompleted: true,
          preferredLanguage: 'en',
        },
      };
    }

    try {
      const response = await apiClient.post<LoginResponse>('/api/auth/login', credentials);

      if (!response || !response.data) {
        throw new Error('Invalid response from server');
      }

      if (!response.data.token || !response.data.user) {
        throw new Error('Missing authentication data in response');
      }

      return response.data;
    } catch (error: any) {
      // Re-throw with better error message if needed
      if (error.message) {
        throw error;
      }
      throw new Error('Login failed. Please try again.');
    }
  },

  /**
   * Register new user
   */
  register: async (data: RegisterRequest): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>('/api/auth/register', data);
    return response.data;
  },

  /**
   * Request password reset
   */
  forgotPassword: async (data: ForgotPasswordRequest): Promise<ForgotPasswordResponse> => {
    const response = await apiClient.post<ForgotPasswordResponse>('/api/auth/forgot-password', data);
    return response.data;
  },

  /**
   * Verify email with token
   */
  verifyEmail: async (data: VerifyEmailRequest): Promise<VerifyEmailResponse> => {
    const response = await apiClient.post<VerifyEmailResponse>('/api/auth/verify-email', data);
    return response.data;
  },

  /**
   * Resend verification email
   */
  resendVerificationEmail: async (
    data: ResendVerificationRequest
  ): Promise<ResendVerificationResponse> => {
    const response = await apiClient.post<ResendVerificationResponse>(
      '/api/auth/resend-verification',
      data
    );
    return response.data;
  },

  /**
   * Get current user
   */
  getCurrentUser: async () => {
    try {
      const response = await apiClient.get('/api/auth/me');

      if (!response || !response.data) {
        throw new Error('Invalid response from server');
      }

      return response.data;
    } catch (error: any) {
      // Re-throw the error so it can be handled by the caller
      throw error;
    }
  },

  /**
   * Logout (client-side only, token cleared by interceptor)
   */
  logout: async () => {
    // Token clearing is handled by the interceptor
    return Promise.resolve();
  },

  /**
   * Send OTP to phone number
   */
  sendPhoneOTP: async (data: SendPhoneOTPRequest): Promise<SendPhoneOTPResponse> => {
    try {
      const response = await apiClient.post<SendPhoneOTPResponse>('/api/auth/send-phone-otp', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error?.response?.data?.message || 'Failed to send OTP. Please try again.');
    }
  },

  /**
   * Verify phone OTP code
   */
  verifyPhoneOTP: async (data: VerifyPhoneOTPRequest): Promise<VerifyPhoneOTPResponse> => {
    try {
      const response = await apiClient.post<VerifyPhoneOTPResponse>('/api/auth/verify-phone-otp', data);

      if (!response || !response.data) {
        throw new Error('Invalid response from server');
      }

      if (!response.data.token || !response.data.user) {
        throw new Error('Missing authentication data in response');
      }

      return response.data;
    } catch (error: any) {
      throw new Error(error?.response?.data?.message || 'Invalid verification code. Please try again.');
    }
  },
};
