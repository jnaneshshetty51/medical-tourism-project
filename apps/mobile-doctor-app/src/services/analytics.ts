/**
 * Advanced Analytics Service
 * Tracks user behavior, engagement metrics, and app usage patterns
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../store/authStore';

const ANALYTICS_STORAGE_KEY = 'doctor_app_analytics';
const MAX_EVENTS_IN_MEMORY = 1000;

export interface AnalyticsEvent {
  id: string;
  type: 'screen_view' | 'action' | 'engagement' | 'error' | 'performance';
  screen?: string;
  action?: string;
  metadata?: Record<string, any>;
  timestamp: number;
  userId?: string;
  sessionId: string;
}

export interface UserEngagement {
  dailyActive: number;
  weeklyActive: number;
  monthlyActive: number;
  totalSessions: number;
  averageSessionDuration: number;
  screensPerSession: number;
}

export interface ScreenAnalytics {
  screen: string;
  viewCount: number;
  averageTimeSpent: number;
  lastViewed: number;
  actions: Record<string, number>;
}

export interface ActionAnalytics {
  action: string;
  count: number;
  lastPerformed: number;
  context?: Record<string, any>;
}

class AnalyticsService {
  private events: AnalyticsEvent[] = [];
  private sessionId: string;
  private sessionStartTime: number = Date.now();
  private screenStartTimes: Map<string, number> = new Map();
  private isInitialized = false;

  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.initialize();
    this.startPeriodicCleanup();
  }

  /**
   * Start periodic cleanup of old data (runs daily)
   */
  private startPeriodicCleanup() {
    // Run cleanup every 24 hours
    this.cleanupInterval = setInterval(() => {
      this.cleanupOldData();
    }, 24 * 60 * 60 * 1000);
  }

  /**
   * Cleanup old data (older than 7 days)
   */
  private async cleanupOldData() {
    try {
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      this.events = this.events.filter((e) => e.timestamp > sevenDaysAgo);
      await this.persistEvents();
    } catch (error) {
      console.error('Analytics cleanup error:', error);
    }
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async initialize() {
    try {
      // Load persisted events
      const stored = await AsyncStorage.getItem(ANALYTICS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.events = parsed.events || [];
        // Cleanup old data on initialization
        await this.cleanupOldData();
      }
      this.isInitialized = true;
    } catch (error) {
      console.error('Analytics initialization error:', error);
      this.isInitialized = true; // Continue even if storage fails
    }
  }

  private async persistEvents() {
    try {
      await AsyncStorage.setItem(
        ANALYTICS_STORAGE_KEY,
        JSON.stringify({ events: this.events.slice(-MAX_EVENTS_IN_MEMORY) })
      );
    } catch (error) {
      console.error('Analytics persistence error:', error);
    }
  }

  /**
   * Track a screen view
   */
  trackScreenView(screen: string, metadata?: Record<string, any>) {
    // Track time spent on previous screen
    if (this.screenStartTimes.size > 0) {
      const previousScreen = Array.from(this.screenStartTimes.keys())[0];
      const timeSpent = Date.now() - (this.screenStartTimes.get(previousScreen) || Date.now());
      this.trackEvent('engagement', {
        screen: previousScreen,
        timeSpent,
        ...metadata,
      });
      this.screenStartTimes.clear();
    }

    // Start tracking new screen
    this.screenStartTimes.set(screen, Date.now());

    this.trackEvent('screen_view', {
      screen,
      ...metadata,
    });
  }

  /**
   * Track a user action
   */
  trackAction(action: string, metadata?: Record<string, any>) {
    this.trackEvent('action', {
      action,
      ...metadata,
    });
  }

  /**
   * Track engagement metrics
   */
  trackEngagement(type: string, value: number, metadata?: Record<string, any>) {
    this.trackEvent('engagement', {
      type,
      value,
      ...metadata,
    });
  }

  /**
   * Track performance metrics
   */
  trackPerformance(metric: string, value: number, metadata?: Record<string, any>) {
    this.trackEvent('performance', {
      metric,
      value,
      ...metadata,
    });
  }

  /**
   * Track errors
   */
  trackError(error: Error | string, context?: Record<string, any>) {
    this.trackEvent('error', {
      error: typeof error === 'string' ? error : error.message,
      stack: typeof error === 'object' ? error.stack : undefined,
      ...context,
    });
  }

  /**
   * Core event tracking method
   */
  private trackEvent(type: AnalyticsEvent['type'], metadata?: Record<string, any>) {
    let userId: string | undefined;
    try {
      const { user } = useAuthStore.getState();
      userId = user?.id;
    } catch (error) {
      // Store might not be initialized yet
    }
    
    const event: AnalyticsEvent = {
      id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      ...metadata,
      timestamp: Date.now(),
      userId,
      sessionId: this.sessionId,
    };

    this.events.push(event);

    // Persist periodically (every 10 events or every 30 seconds)
    if (this.events.length % 10 === 0) {
      this.persistEvents();
    }

    // Limit in-memory events
    if (this.events.length > MAX_EVENTS_IN_MEMORY) {
      this.events = this.events.slice(-MAX_EVENTS_IN_MEMORY);
    }
  }

  /**
   * Get user engagement metrics
   */
  async getEngagementMetrics(): Promise<UserEngagement> {
    await this.initialize();
    
    const now = Date.now();
    const oneDayAgo = now - 24 * 60 * 60 * 1000;
    const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const oneMonthAgo = now - 30 * 24 * 60 * 60 * 1000;

    const dailySessions = new Set<string>();
    const weeklySessions = new Set<string>();
    const monthlySessions = new Set<string>();
    const sessionDurations: number[] = [];
    const screensPerSession: number[] = [];

    const sessions = new Map<string, { start: number; end: number; screens: Set<string> }>();

    this.events.forEach((event) => {
      if (event.timestamp >= oneMonthAgo) {
        monthlySessions.add(event.sessionId);
      }
      if (event.timestamp >= oneWeekAgo) {
        weeklySessions.add(event.sessionId);
      }
      if (event.timestamp >= oneDayAgo) {
        dailySessions.add(event.sessionId);
      }

      if (!sessions.has(event.sessionId)) {
        sessions.set(event.sessionId, {
          start: event.timestamp,
          end: event.timestamp,
          screens: new Set(),
        });
      }

      const session = sessions.get(event.sessionId)!;
      session.start = Math.min(session.start, event.timestamp);
      session.end = Math.max(session.end, event.timestamp);
      
      if (event.screen) {
        session.screens.add(event.screen);
      }
    });

    sessions.forEach((session) => {
      sessionDurations.push(session.end - session.start);
      screensPerSession.push(session.screens.size);
    });

    const avgDuration =
      sessionDurations.length > 0
        ? sessionDurations.reduce((a, b) => a + b, 0) / sessionDurations.length
        : 0;

    const avgScreens =
      screensPerSession.length > 0
        ? screensPerSession.reduce((a, b) => a + b, 0) / screensPerSession.length
        : 0;

    return {
      dailyActive: dailySessions.size,
      weeklyActive: weeklySessions.size,
      monthlyActive: monthlySessions.size,
      totalSessions: sessions.size,
      averageSessionDuration: avgDuration,
      screensPerSession: avgScreens,
    };
  }

  /**
   * Get screen analytics
   */
  async getScreenAnalytics(): Promise<ScreenAnalytics[]> {
    await this.initialize();

    const screenMap = new Map<string, ScreenAnalytics>();

    this.events.forEach((event) => {
      if (event.type === 'screen_view' && event.screen) {
        if (!screenMap.has(event.screen)) {
          screenMap.set(event.screen, {
            screen: event.screen,
            viewCount: 0,
            averageTimeSpent: 0,
            lastViewed: event.timestamp,
            actions: {},
          });
        }

        const analytics = screenMap.get(event.screen)!;
        analytics.viewCount++;
        analytics.lastViewed = Math.max(analytics.lastViewed, event.timestamp);
      }

      if (event.type === 'engagement' && event.screen && event.timeSpent) {
        const analytics = screenMap.get(event.screen);
        if (analytics) {
          // Update average time spent
          const currentAvg = analytics.averageTimeSpent;
          const newCount = analytics.viewCount;
          analytics.averageTimeSpent =
            (currentAvg * (newCount - 1) + event.timeSpent) / newCount;
        }
      }

      if (event.type === 'action' && event.screen && event.action) {
        const analytics = screenMap.get(event.screen);
        if (analytics) {
          analytics.actions[event.action] = (analytics.actions[event.action] || 0) + 1;
        }
      }
    });

    return Array.from(screenMap.values());
  }

  /**
   * Get action analytics
   */
  async getActionAnalytics(): Promise<ActionAnalytics[]> {
    await this.initialize();

    const actionMap = new Map<string, ActionAnalytics>();

    this.events.forEach((event) => {
      if (event.type === 'action' && event.action) {
        if (!actionMap.has(event.action)) {
          actionMap.set(event.action, {
            action: event.action,
            count: 0,
            lastPerformed: event.timestamp,
            context: {},
          });
        }

        const analytics = actionMap.get(event.action)!;
        analytics.count++;
        analytics.lastPerformed = Math.max(analytics.lastPerformed, event.timestamp);
      }
    });

    return Array.from(actionMap.values()).sort((a, b) => b.count - a.count);
  }

  /**
   * End current session and start a new one
   */
  endSession() {
    // Track time spent on current screen
    if (this.screenStartTimes.size > 0) {
      const screen = Array.from(this.screenStartTimes.keys())[0];
      const timeSpent = Date.now() - (this.screenStartTimes.get(screen) || Date.now());
      this.trackEngagement('session_end', timeSpent, { screen });
    }

    const sessionDuration = Date.now() - this.sessionStartTime;
    this.trackEngagement('session_duration', sessionDuration);

    // Start new session
    this.sessionId = this.generateSessionId();
    this.sessionStartTime = Date.now();
    this.screenStartTimes.clear();
  }

  /**
   * Clear all analytics data
   */
  async clearAnalytics() {
    this.events = [];
    await AsyncStorage.removeItem(ANALYTICS_STORAGE_KEY);
  }

  /**
   * Cleanup old data manually
   */
  async cleanupOldData() {
    try {
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const initialCount = this.events.length;
      this.events = this.events.filter((e) => e.timestamp > sevenDaysAgo);
      const removedCount = initialCount - this.events.length;
      
      if (removedCount > 0) {
        await this.persistEvents();
        if (__DEV__) console.log(`Analytics: Cleaned up ${removedCount} old events`);
      }
    } catch (error) {
      console.error('Analytics cleanup error:', error);
    }
  }

  /**
   * Stop periodic cleanup (useful for testing or cleanup)
   */
  stopPeriodicCleanup() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  /**
   * Export analytics data
   */
  async exportAnalytics(): Promise<AnalyticsEvent[]> {
    await this.initialize();
    return [...this.events];
  }
}

// Singleton instance
export const analyticsService = new AnalyticsService();
