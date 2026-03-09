/**
 * Performance Tracking Service
 * Monitors app performance metrics, network latency, API response times, and memory usage
 */

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PERFORMANCE_STORAGE_KEY = 'doctor_app_performance';
const MAX_METRICS_IN_MEMORY = 500;

export interface PerformanceMetric {
  id: string;
  type: 'network' | 'api' | 'screen_load' | 'memory' | 'crash' | 'error';
  name: string;
  value: number;
  unit: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface NetworkMetric {
  endpoint: string;
  method: string;
  statusCode?: number;
  responseTime: number;
  timestamp: number;
  error?: string;
}

export interface ScreenLoadMetric {
  screen: string;
  loadTime: number;
  timestamp: number;
}

export interface MemoryMetric {
  used: number;
  total: number;
  percentage: number;
  timestamp: number;
}

export interface CrashReport {
  id: string;
  error: string;
  stack?: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

class PerformanceService {
  private metrics: PerformanceMetric[] = [];
  private networkMetrics: NetworkMetric[] = [];
  private screenLoadMetrics: ScreenLoadMetric[] = [];
  private memoryMetrics: MemoryMetric[] = [];
  private crashReports: CrashReport[] = [];
  private screenLoadStartTimes: Map<string, number> = new Map();
  private isInitialized = false;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initialize();
    this.setupErrorHandling();
    this.startMemoryMonitoring();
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
      const initialMetrics = this.metrics.length;
      const initialNetwork = this.networkMetrics.length;
      const initialScreens = this.screenLoadMetrics.length;
      const initialMemory = this.memoryMetrics.length;
      const initialCrashes = this.crashReports.length;

      this.metrics = this.metrics.filter((m) => m.timestamp > sevenDaysAgo);
      this.networkMetrics = this.networkMetrics.filter((m) => m.timestamp > sevenDaysAgo);
      this.screenLoadMetrics = this.screenLoadMetrics.filter((m) => m.timestamp > sevenDaysAgo);
      this.memoryMetrics = this.memoryMetrics.filter((m) => m.timestamp > sevenDaysAgo);
      this.crashReports = this.crashReports.filter((c) => c.timestamp > sevenDaysAgo);

      const removedCount =
        (initialMetrics - this.metrics.length) +
        (initialNetwork - this.networkMetrics.length) +
        (initialScreens - this.screenLoadMetrics.length) +
        (initialMemory - this.memoryMetrics.length) +
        (initialCrashes - this.crashReports.length);

      if (removedCount > 0) {
        await this.persistMetrics();
        if (__DEV__) console.log(`Performance: Cleaned up ${removedCount} old metrics`);
      }
    } catch (error) {
      console.error('Performance cleanup error:', error);
    }
  }

  private async initialize() {
    try {
      const stored = await AsyncStorage.getItem(PERFORMANCE_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.metrics = parsed.metrics || [];
        this.networkMetrics = parsed.networkMetrics || [];
        this.screenLoadMetrics = parsed.screenLoadMetrics || [];
        this.memoryMetrics = parsed.memoryMetrics || [];
        this.crashReports = parsed.crashReports || [];

        // Cleanup old data on initialization
        await this.cleanupOldData();
      }
      this.isInitialized = true;
    } catch (error) {
      console.error('Performance service initialization error:', error);
      this.isInitialized = true;
    }
  }

  private async persistMetrics() {
    try {
      await AsyncStorage.setItem(
        PERFORMANCE_STORAGE_KEY,
        JSON.stringify({
          metrics: this.metrics.slice(-MAX_METRICS_IN_MEMORY),
          networkMetrics: this.networkMetrics.slice(-100),
          screenLoadMetrics: this.screenLoadMetrics.slice(-100),
          memoryMetrics: this.memoryMetrics.slice(-100),
          crashReports: this.crashReports.slice(-50),
        })
      );
    } catch (error) {
      console.error('Performance persistence error:', error);
    }
  }

  private setupErrorHandling() {
    // Track unhandled errors
    const originalErrorHandler = ErrorUtils.getGlobalHandler();
    ErrorUtils.setGlobalHandler((error: Error, isFatal?: boolean) => {
      this.trackCrash(error, { isFatal });
      if (originalErrorHandler) {
        originalErrorHandler(error, isFatal);
      }
    });

    // Track promise rejections
    if (typeof global !== 'undefined' && global.Promise) {
      const originalRejectionHandler = global.Promise.reject;
      // Note: This is a simplified approach - in production, use proper promise rejection tracking
    }
  }

  private startMemoryMonitoring() {
    // Monitor memory usage periodically (every 30 seconds)
    setInterval(() => {
      this.measureMemory();
    }, 30000);
  }

  /**
   * Track network request performance
   */
  trackNetworkRequest(
    endpoint: string,
    method: string,
    responseTime: number,
    statusCode?: number,
    error?: string
  ) {
    const metric: NetworkMetric = {
      endpoint,
      method,
      statusCode,
      responseTime,
      timestamp: Date.now(),
      error,
    };

    this.networkMetrics.push(metric);

    // Also add to general metrics
    this.trackMetric('network', `${method} ${endpoint}`, responseTime, 'ms', {
      statusCode,
      error,
    });

    // Persist periodically
    if (this.networkMetrics.length % 10 === 0) {
      this.persistMetrics();
    }

    // Limit in-memory metrics
    if (this.networkMetrics.length > 100) {
      this.networkMetrics = this.networkMetrics.slice(-100);
    }
  }

  /**
   * Track API response time
   */
  trackAPIResponse(apiName: string, responseTime: number, success: boolean, metadata?: Record<string, any>) {
    this.trackMetric('api', apiName, responseTime, 'ms', {
      success,
      ...metadata,
    });
  }

  /**
   * Start tracking screen load time
   */
  startScreenLoad(screen: string) {
    this.screenLoadStartTimes.set(screen, Date.now());
  }

  /**
   * End tracking screen load time
   */
  endScreenLoad(screen: string) {
    const startTime = this.screenLoadStartTimes.get(screen);
    if (startTime) {
      const loadTime = Date.now() - startTime;
      const metric: ScreenLoadMetric = {
        screen,
        loadTime,
        timestamp: Date.now(),
      };

      this.screenLoadMetrics.push(metric);

      this.trackMetric('screen_load', screen, loadTime, 'ms');

      this.screenLoadStartTimes.delete(screen);

      // Persist periodically
      if (this.screenLoadMetrics.length % 10 === 0) {
        this.persistMetrics();
      }

      // Limit in-memory metrics
      if (this.screenLoadMetrics.length > 100) {
        this.screenLoadMetrics = this.screenLoadMetrics.slice(-100);
      }
    }
  }

  /**
   * Measure current memory usage
   */
  private measureMemory() {
    try {
      // Note: React Native doesn't provide direct memory APIs
      // This is a placeholder - in production, you might use native modules
      // or third-party libraries for accurate memory measurement
      
      // For now, we'll track a simplified metric
      // In a real implementation, you'd use:
      // - react-native-device-info for device info
      // - Native modules for actual memory usage
      
      const used = 0; // Placeholder
      const total = 0; // Placeholder
      const percentage = 0; // Placeholder

      const metric: MemoryMetric = {
        used,
        total,
        percentage,
        timestamp: Date.now(),
      };

      this.memoryMetrics.push(metric);

      // Limit in-memory metrics
      if (this.memoryMetrics.length > 100) {
        this.memoryMetrics = this.memoryMetrics.slice(-100);
      }
    } catch (error) {
      console.error('Memory measurement error:', error);
    }
  }

  /**
   * Track a crash
   */
  trackCrash(error: Error | string, metadata?: Record<string, any>) {
    const crash: CrashReport = {
      id: `crash_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      error: typeof error === 'string' ? error : error.message,
      stack: typeof error === 'object' ? error.stack : undefined,
      timestamp: Date.now(),
      metadata: {
        platform: Platform.OS,
        ...metadata,
      },
    };

    this.crashReports.push(crash);
    this.trackMetric('crash', 'app_crash', 1, 'count', metadata);

    // Persist immediately for crashes
    this.persistMetrics();

    // Limit crash reports
    if (this.crashReports.length > 50) {
      this.crashReports = this.crashReports.slice(-50);
    }
  }

  /**
   * Track an error
   */
  trackError(error: Error | string, metadata?: Record<string, any>) {
    this.trackMetric('error', typeof error === 'string' ? error : error.message, 1, 'count', {
      stack: typeof error === 'object' ? error.stack : undefined,
      ...metadata,
    });
  }

  /**
   * Core metric tracking method
   */
  private trackMetric(
    type: PerformanceMetric['type'],
    name: string,
    value: number,
    unit: string,
    metadata?: Record<string, any>
  ) {
    const metric: PerformanceMetric = {
      id: `metric_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      name,
      value,
      unit,
      timestamp: Date.now(),
      metadata,
    };

    this.metrics.push(metric);

    // Persist periodically
    if (this.metrics.length % 10 === 0) {
      this.persistMetrics();
    }

    // Limit in-memory metrics
    if (this.metrics.length > MAX_METRICS_IN_MEMORY) {
      this.metrics = this.metrics.slice(-MAX_METRICS_IN_MEMORY);
    }
  }

  /**
   * Get network performance metrics
   */
  getNetworkMetrics(): {
    averageLatency: number;
    averageResponseTime: number;
    errorRate: number;
    requestsByEndpoint: Record<string, { count: number; avgTime: number }>;
  } {
    if (this.networkMetrics.length === 0) {
      return {
        averageLatency: 0,
        averageResponseTime: 0,
        errorRate: 0,
        requestsByEndpoint: {},
      };
    }

    const successful = this.networkMetrics.filter((m) => !m.error && m.statusCode && m.statusCode < 400);
    const errors = this.networkMetrics.filter((m) => m.error || (m.statusCode && m.statusCode >= 400));

    const avgResponseTime =
      successful.length > 0
        ? successful.reduce((sum, m) => sum + m.responseTime, 0) / successful.length
        : 0;

    const errorRate = this.networkMetrics.length > 0 ? errors.length / this.networkMetrics.length : 0;

    const endpointMap = new Map<string, { count: number; totalTime: number }>();
    this.networkMetrics.forEach((m) => {
      if (!endpointMap.has(m.endpoint)) {
        endpointMap.set(m.endpoint, { count: 0, totalTime: 0 });
      }
      const entry = endpointMap.get(m.endpoint)!;
      entry.count++;
      entry.totalTime += m.responseTime;
    });

    const requestsByEndpoint: Record<string, { count: number; avgTime: number }> = {};
    endpointMap.forEach((value, key) => {
      requestsByEndpoint[key] = {
        count: value.count,
        avgTime: value.totalTime / value.count,
      };
    });

    return {
      averageLatency: avgResponseTime,
      averageResponseTime: avgResponseTime,
      errorRate,
      requestsByEndpoint,
    };
  }

  /**
   * Get screen load performance
   */
  getScreenLoadMetrics(): {
    averageLoadTime: number;
    screens: Record<string, { count: number; avgLoadTime: number }>;
  } {
    if (this.screenLoadMetrics.length === 0) {
      return {
        averageLoadTime: 0,
        screens: {},
      };
    }

    const avgLoadTime =
      this.screenLoadMetrics.reduce((sum, m) => sum + m.loadTime, 0) / this.screenLoadMetrics.length;

    const screenMap = new Map<string, { count: number; totalTime: number }>();
    this.screenLoadMetrics.forEach((m) => {
      if (!screenMap.has(m.screen)) {
        screenMap.set(m.screen, { count: 0, totalTime: 0 });
      }
      const entry = screenMap.get(m.screen)!;
      entry.count++;
      entry.totalTime += m.loadTime;
    });

    const screens: Record<string, { count: number; avgLoadTime: number }> = {};
    screenMap.forEach((value, key) => {
      screens[key] = {
        count: value.count,
        avgLoadTime: value.totalTime / value.count,
      };
    });

    return {
      averageLoadTime: avgLoadTime,
      screens,
    };
  }

  /**
   * Get crash reports
   */
  getCrashReports(): CrashReport[] {
    return [...this.crashReports];
  }

  /**
   * Get error rate
   */
  getErrorRate(): number {
    const errors = this.metrics.filter((m) => m.type === 'error' || m.type === 'crash');
    return this.metrics.length > 0 ? errors.length / this.metrics.length : 0;
  }

  /**
   * Clear all performance data
   */
  async clearPerformanceData() {
    this.metrics = [];
    this.networkMetrics = [];
    this.screenLoadMetrics = [];
    this.memoryMetrics = [];
    this.crashReports = [];
    await AsyncStorage.removeItem(PERFORMANCE_STORAGE_KEY);
  }

  /**
   * Cleanup old data manually
   */
  async cleanupOldData() {
    try {
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const initialMetrics = this.metrics.length;
      const initialNetwork = this.networkMetrics.length;
      const initialScreens = this.screenLoadMetrics.length;
      const initialMemory = this.memoryMetrics.length;
      const initialCrashes = this.crashReports.length;

      this.metrics = this.metrics.filter((m) => m.timestamp > sevenDaysAgo);
      this.networkMetrics = this.networkMetrics.filter((m) => m.timestamp > sevenDaysAgo);
      this.screenLoadMetrics = this.screenLoadMetrics.filter((m) => m.timestamp > sevenDaysAgo);
      this.memoryMetrics = this.memoryMetrics.filter((m) => m.timestamp > sevenDaysAgo);
      this.crashReports = this.crashReports.filter((c) => c.timestamp > sevenDaysAgo);

      const removedCount =
        (initialMetrics - this.metrics.length) +
        (initialNetwork - this.networkMetrics.length) +
        (initialScreens - this.screenLoadMetrics.length) +
        (initialMemory - this.memoryMetrics.length) +
        (initialCrashes - this.crashReports.length);

      if (removedCount > 0) {
        await this.persistMetrics();
        if (__DEV__) console.log(`Performance: Cleaned up ${removedCount} old metrics`);
      }
    } catch (error) {
      console.error('Performance cleanup error:', error);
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
   * Export performance data
   */
  async exportPerformanceData() {
    await this.initialize();
    return {
      metrics: [...this.metrics],
      networkMetrics: [...this.networkMetrics],
      screenLoadMetrics: [...this.screenLoadMetrics],
      memoryMetrics: [...this.memoryMetrics],
      crashReports: [...this.crashReports],
    };
  }
}

// Singleton instance
export const performanceService = new PerformanceService();
