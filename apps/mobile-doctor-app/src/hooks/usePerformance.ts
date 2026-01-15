/**
 * Performance Hook
 * Provides easy access to performance tracking
 */

import { useEffect } from 'react';
import { useSegments } from 'expo-router';
import { performanceService } from '../services/performance';

export function usePerformance() {
  const segments = useSegments();

  // Track screen load times automatically
  useEffect(() => {
    const screen = segments.join('/') || 'index';
    performanceService.startScreenLoad(screen);
    
    // End tracking when component unmounts or screen changes
    return () => {
      performanceService.endScreenLoad(screen);
    };
  }, [segments]);

  return {
    trackNetworkRequest: performanceService.trackNetworkRequest.bind(performanceService),
    trackAPIResponse: performanceService.trackAPIResponse.bind(performanceService),
    startScreenLoad: performanceService.startScreenLoad.bind(performanceService),
    endScreenLoad: performanceService.endScreenLoad.bind(performanceService),
    trackError: performanceService.trackError.bind(performanceService),
    trackCrash: performanceService.trackCrash.bind(performanceService),
    getNetworkMetrics: performanceService.getNetworkMetrics.bind(performanceService),
    getScreenLoadMetrics: performanceService.getScreenLoadMetrics.bind(performanceService),
    getCrashReports: performanceService.getCrashReports.bind(performanceService),
    getErrorRate: performanceService.getErrorRate.bind(performanceService),
  };
}
