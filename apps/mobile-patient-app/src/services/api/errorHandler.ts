import { AxiosError } from 'axios';

/**
 * Error types for better error categorization
 */
export enum ErrorType {
  NETWORK = 'NETWORK',
  TIMEOUT = 'TIMEOUT',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  SERVER_ERROR = 'SERVER_ERROR',
  VALIDATION = 'VALIDATION',
  UNKNOWN = 'UNKNOWN',
}

/**
 * Custom error class with type and retry information
 */
export class ApiError extends Error {
  type: ErrorType;
  statusCode?: number;
  originalError?: any;
  retryable: boolean;

  constructor(
    message: string,
    type: ErrorType,
    statusCode?: number,
    originalError?: any,
    retryable: boolean = false
  ) {
    super(message);
    this.name = 'ApiError';
    this.type = type;
    this.statusCode = statusCode;
    this.originalError = originalError;
    this.retryable = retryable;
  }
}

/**
 * Categorize axios errors into specific error types
 */
export function categorizeError(error: any): ApiError {
  if (!error.isAxiosError) {
    return new ApiError(
      error.message || 'An unknown error occurred',
      ErrorType.UNKNOWN,
      undefined,
      error,
      false
    );
  }

  const axiosError = error as AxiosError;

  // Network errors (no response received)
  if (!axiosError.response) {
    if (axiosError.code === 'ECONNABORTED' || axiosError.message.includes('timeout')) {
      return new ApiError(
        'Request timed out. Please check your connection and try again.',
        ErrorType.TIMEOUT,
        undefined,
        axiosError,
        true // Timeouts are retryable
      );
    }

    if (axiosError.code === 'ERR_NETWORK' || axiosError.message.includes('Network Error')) {
      return new ApiError(
        'Network error. Please check your internet connection.',
        ErrorType.NETWORK,
        undefined,
        axiosError,
        true // Network errors are retryable
      );
    }

    return new ApiError(
      'Unable to connect to server. Please check your connection.',
      ErrorType.NETWORK,
      undefined,
      axiosError,
      true
    );
  }

  // HTTP response errors
  const status = axiosError.response.status;
  const responseData = axiosError.response.data as any;

  switch (status) {
    case 401:
      return new ApiError(
        responseData?.error || 'Authentication required. Please log in again.',
        ErrorType.UNAUTHORIZED,
        status,
        axiosError,
        false
      );

    case 403:
      return new ApiError(
        responseData?.error || 'You do not have permission to perform this action.',
        ErrorType.FORBIDDEN,
        status,
        axiosError,
        false
      );

    case 404:
      return new ApiError(
        responseData?.error || 'The requested resource was not found.',
        ErrorType.NOT_FOUND,
        status,
        axiosError,
        false
      );

    case 422:
    case 400:
      return new ApiError(
        responseData?.error || responseData?.message || 'Invalid request. Please check your input.',
        ErrorType.VALIDATION,
        status,
        axiosError,
        false
      );

    case 500:
    case 502:
    case 503:
    case 504:
      return new ApiError(
        responseData?.error || 'Server error. Please try again later.',
        ErrorType.SERVER_ERROR,
        status,
        axiosError,
        true // Server errors might be temporary, so retryable
      );

    default:
      return new ApiError(
        responseData?.error || `Request failed with status ${status}`,
        ErrorType.UNKNOWN,
        status,
        axiosError,
        status >= 500 // Retryable if server error
      );
  }
}

/**
 * Get user-friendly error message
 */
export function getErrorMessage(error: ApiError | Error): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  return error.message || 'An unexpected error occurred';
}

/**
 * Check if error is retryable
 */
export function isRetryableError(error: ApiError | Error): boolean {
  if (error instanceof ApiError) {
    return error.retryable;
  }
  return false;
}

/**
 * Check if error requires re-authentication
 */
export function requiresAuth(error: ApiError | Error): boolean {
  if (error instanceof ApiError) {
    return error.type === ErrorType.UNAUTHORIZED;
  }
  return false;
}
