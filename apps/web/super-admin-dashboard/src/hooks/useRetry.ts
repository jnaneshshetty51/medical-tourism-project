'use client';

import { useState, useCallback } from 'react';

export function useRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3
): {
  execute: () => Promise<T | null>;
  isLoading: boolean;
  error: Error | null;
  retryCount: number;
} {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const execute = useCallback(async (): Promise<T | null> => {
    setIsLoading(true);
    setError(null);
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        setRetryCount(attempt);
        const result = await fn();
        setIsLoading(false);
        setRetryCount(0);
        return result;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        setError(lastError);

        // Don't retry on the last attempt
        if (attempt < maxRetries) {
          // Exponential backoff: wait 1s, 2s, 4s...
          const delay = Math.min(1000 * Math.pow(2, attempt), 10000);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    setIsLoading(false);
    return null;
  }, [fn, maxRetries]);

  return { execute, isLoading, error, retryCount };
}
