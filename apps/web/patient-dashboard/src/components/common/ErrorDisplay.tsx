'use client';

import { AlertTriangle, RefreshCw, X } from 'lucide-react';
import { useState } from 'react';

interface ErrorDisplayProps {
  error: Error | string;
  onRetry?: () => void;
  title?: string;
  className?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
}

export function ErrorDisplay({
  error,
  onRetry,
  title = 'Error',
  className = '',
  dismissible = false,
  onDismiss,
}: ErrorDisplayProps) {
  const [dismissed, setDismissed] = useState(false);

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  if (dismissed) {
    return null;
  }

  const errorMessage = error instanceof Error ? error.message : error;

  return (
    <div
      className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}
    >
      <div className="flex items-start">
        <AlertTriangle className="h-5 w-5 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-red-800 mb-1">{title}</h3>
          <p className="text-sm text-red-700">{errorMessage}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-3 flex items-center gap-2 text-sm text-red-800 hover:text-red-900 font-medium"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          )}
        </div>
        {dismissible && (
          <button
            onClick={handleDismiss}
            className="ml-3 text-red-400 hover:text-red-600 transition"
            aria-label="Dismiss error"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
