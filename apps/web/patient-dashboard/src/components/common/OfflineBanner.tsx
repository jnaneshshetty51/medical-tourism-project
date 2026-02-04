'use client';

import { useEffect, useState } from 'react';
import { useOffline } from '@/hooks/useOffline';
import { WifiOff, Wifi, X } from 'lucide-react';

export function OfflineBanner() {
  const { isOffline, wasOffline } = useOffline();
  const [showBackOnline, setShowBackOnline] = useState(false);

  useEffect(() => {
    if (wasOffline && !isOffline) {
      setShowBackOnline(true);
      const timer = setTimeout(() => setShowBackOnline(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [wasOffline, isOffline]);

  if (!isOffline && !showBackOnline) {
    return null;
  }

  if (isOffline) {
    return (
      <div className="fixed top-0 left-0 right-0 z-50 bg-yellow-500 text-yellow-900 px-4 py-3 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <WifiOff className="h-5 w-5" />
            <div>
              <p className="font-semibold">You're offline</p>
              <p className="text-sm">Some features may not be available. Please check your internet connection.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showBackOnline) {
    return (
      <div className="fixed top-0 left-0 right-0 z-50 bg-green-500 text-green-900 px-4 py-3 shadow-lg animate-slide-down">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Wifi className="h-5 w-5" />
            <div>
              <p className="font-semibold">You're back online</p>
              <p className="text-sm">Your connection has been restored.</p>
            </div>
          </div>
          <button
            onClick={() => setShowBackOnline(false)}
            className="text-green-900 hover:text-green-800 transition"
            aria-label="Dismiss"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}
