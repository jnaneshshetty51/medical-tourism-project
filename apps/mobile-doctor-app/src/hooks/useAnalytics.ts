/**
 * Analytics Hook
 * Provides easy access to analytics tracking
 */

import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { analyticsService } from '../services/analytics';

export function useAnalytics() {
  const router = useRouter();
  const segments = useSegments();

  // Track screen views automatically
  useEffect(() => {
    const screen = segments.join('/') || 'index';
    analyticsService.trackScreenView(screen);
  }, [segments]);

  // Track screen view on mount
  useEffect(() => {
    return () => {
      // End session when component unmounts
      analyticsService.endSession();
    };
  }, []);

  return {
    trackScreenView: analyticsService.trackScreenView.bind(analyticsService),
    trackAction: analyticsService.trackAction.bind(analyticsService),
    trackEngagement: analyticsService.trackEngagement.bind(analyticsService),
    trackError: analyticsService.trackError.bind(analyticsService),
    getEngagementMetrics: analyticsService.getEngagementMetrics.bind(analyticsService),
    getScreenAnalytics: analyticsService.getScreenAnalytics.bind(analyticsService),
    getActionAnalytics: analyticsService.getActionAnalytics.bind(analyticsService),
  };
}
