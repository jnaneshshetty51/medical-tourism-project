/**
 * Call Analytics and Monitoring
 */

import { prisma } from '@medical-tourism-project/shared-utilities';

export interface CallAnalytics {
  appointmentId: string;
  roomId: string;
  startedAt: Date;
  endedAt?: Date;
  duration?: number;
  status: 'started' | 'completed' | 'failed' | 'abandoned';
  doctorId?: string;
  patientId?: string;
  connectionQuality?: 'excellent' | 'good' | 'poor';
  error?: string;
}

const activeCalls = new Map<string, CallAnalytics>();

/**
 * Track call start
 */
export async function trackCallStart(data: {
  appointmentId?: string;
  roomId: string;
  doctorId?: string;
  patientId?: string;
  callType?: string;
  userAgent?: string;
  platform?: string;
  browser?: string;
  deviceType?: string;
}): Promise<void> {
  const analytics: CallAnalytics = {
    appointmentId: data.appointmentId || '',
    roomId: data.roomId,
    startedAt: new Date(),
    status: 'started',
    doctorId: data.doctorId,
    patientId: data.patientId,
  };

  activeCalls.set(data.roomId, analytics);

  // Log to database
  try {
    await prisma.callAnalytics.create({
      data: {
        appointmentId: data.appointmentId || null,
        roomId: data.roomId,
        callType: data.callType || 'VIDEO',
        doctorId: data.doctorId || null,
        patientId: data.patientId || null,
        status: 'started',
        startedAt: new Date(),
        userAgent: data.userAgent || null,
        platform: data.platform || null,
        browser: data.browser || null,
        deviceType: data.deviceType || null,
      },
    });
    console.log('[Analytics] Call started:', {
      appointmentId: analytics.appointmentId,
      roomId: analytics.roomId,
      timestamp: analytics.startedAt.toISOString(),
    });
  } catch (error) {
    console.error('Error tracking call start:', error);
  }
}

/**
 * Track call end
 */
export async function trackCallEnd(data: {
  roomId: string;
  status: 'completed' | 'failed' | 'abandoned';
  connectionQuality?: 'excellent' | 'good' | 'poor';
  videoQuality?: 'HD' | 'SD' | 'LOW';
  audioQuality?: 'CLEAR' | 'CHOPPY' | 'POOR';
  packetLoss?: number;
  jitter?: number;
  latency?: number;
  error?: string;
  errorCode?: string;
  errorDetails?: string;
  recordingUrl?: string;
  recordingDuration?: number;
  recordingSize?: number;
}): Promise<void> {
  const analytics = activeCalls.get(data.roomId);
  if (!analytics) {
    console.warn('Call analytics not found for room:', data.roomId);
    return;
  }

  const endedAt = new Date();
  const duration = Math.floor(
    (endedAt.getTime() - analytics.startedAt.getTime()) / 1000
  );

  analytics.endedAt = endedAt;
  analytics.duration = duration;
  analytics.status = data.status;
  analytics.connectionQuality = data.connectionQuality;
  analytics.error = data.error;

  activeCalls.delete(data.roomId);

  // Update database
  try {
    await prisma.callAnalytics.update({
      where: { roomId: data.roomId },
      data: {
        endedAt,
        duration,
        status: data.status,
        connectionQuality: data.connectionQuality || null,
        videoQuality: data.videoQuality || null,
        audioQuality: data.audioQuality || null,
        packetLoss: data.packetLoss || null,
        jitter: data.jitter || null,
        latency: data.latency || null,
        error: data.error || null,
        errorCode: data.errorCode || null,
        errorDetails: data.errorDetails || null,
        recordingUrl: data.recordingUrl || null,
        recordingDuration: data.recordingDuration || null,
        recordingSize: data.recordingSize || null,
      },
    });
    console.log('[Analytics] Call ended:', {
      appointmentId: analytics.appointmentId,
      roomId: analytics.roomId,
      duration,
      status: analytics.status,
      quality: analytics.connectionQuality,
      timestamp: endedAt.toISOString(),
    });
  } catch (error) {
    console.error('Error tracking call end:', error);
  }
}

/**
 * Get call statistics
 */
export async function getCallStatistics(): Promise<{
  activeCalls: number;
  totalCalls: number;
  averageDuration: number;
  successRate: number;
}> {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [totalCallsResult, completedCallsResult, avgDurationResult] = await Promise.all([
      prisma.callAnalytics.count({
        where: {
          startedAt: { gte: thirtyDaysAgo },
        },
      }),
      prisma.callAnalytics.count({
        where: {
          startedAt: { gte: thirtyDaysAgo },
          status: 'completed',
        },
      }),
      prisma.callAnalytics.aggregate({
        where: {
          startedAt: { gte: thirtyDaysAgo },
          duration: { not: null },
        },
        _avg: {
          duration: true,
        },
      }),
    ]);

    const totalCalls = totalCallsResult;
    const completedCalls = completedCallsResult;
    const averageDuration = avgDurationResult._avg.duration 
      ? Math.round(avgDurationResult._avg.duration) 
      : 0;
    const successRate = totalCalls > 0 
      ? Math.round((completedCalls / totalCalls) * 100) 
      : 0;

    return {
      activeCalls: activeCalls.size,
      totalCalls,
      averageDuration,
      successRate,
    };
  } catch (error) {
    console.error('Error fetching call statistics:', error);
    return {
      activeCalls: activeCalls.size,
      totalCalls: 0,
      averageDuration: 0,
      successRate: 0,
    };
  }
}

/**
 * Log error for monitoring
 */
export function logCallError(
  roomId: string,
  error: Error | string,
  context?: Record<string, any>
): void {
  const errorMessage = error instanceof Error ? error.message : error;
  console.error('Call error:', {
    roomId,
    error: errorMessage,
    timestamp: new Date().toISOString(),
    ...context,
  });

  // Update analytics if call exists
  const analytics = activeCalls.get(roomId);
  if (analytics) {
    analytics.status = 'failed';
    analytics.error = errorMessage;
  }
}
