/**
 * Push Notification Service
 * Sends push notifications to mobile devices using Expo Push Notification API
 */

import { prisma } from '@medical-tourism-project/shared-utilities';

interface ExpoPushMessage {
  to: string;
  sound?: 'default';
  title: string;
  body: string;
  data?: any;
  badge?: number;
  priority?: 'default' | 'normal' | 'high';
  channelId?: string;
}

/**
 * Send push notification to a single device token
 */
export async function sendPushNotification(
  token: string,
  title: string,
  body: string,
  data?: any,
  options?: {
    sound?: 'default';
    badge?: number;
    priority?: 'default' | 'normal' | 'high';
    channelId?: string;
  }
): Promise<boolean> {
  try {
    const message: ExpoPushMessage = {
      to: token,
      sound: options?.sound || 'default',
      title,
      body,
      data: data || {},
      badge: options?.badge,
      priority: options?.priority || 'default',
      channelId: options?.channelId,
    };

    const response = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-Encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });

    const result = await response.json();
    
    if (result.data?.status === 'ok') {
      console.log('✅ Push notification sent successfully:', token);
      return true;
    } else {
      console.error('❌ Failed to send push notification:', result);
      return false;
    }
  } catch (error) {
    console.error('Error sending push notification:', error);
    return false;
  }
}

/**
 * Send push notification to all devices for a user
 */
export async function sendPushNotificationToUser(
  userId: string,
  title: string,
  body: string,
  data?: any,
  options?: {
    sound?: 'default';
    badge?: number;
    priority?: 'default' | 'normal' | 'high';
    channelId?: string;
  }
): Promise<{ sent: number; failed: number }> {
  try {
    // Get user's notification preferences
    const preferences = await prisma.notificationPreference.findUnique({
      where: { userId },
    });

    // Check if push notifications are enabled
    if (preferences && !preferences.pushEnabled) {
      console.log('Push notifications disabled for user:', userId);
      return { sent: 0, failed: 0 };
    }

    // Get all active devices for user
    const devices = await prisma.pushNotificationDevice.findMany({
      where: {
        userId,
        isActive: true,
      },
    });

    if (devices.length === 0) {
      console.log('No active devices found for user:', userId);
      return { sent: 0, failed: 0 };
    }

    // Send to all devices
    const results = await Promise.all(
      devices.map((device) =>
        sendPushNotification(device.token, title, body, data, options)
      )
    );

    // Update lastUsedAt for successful sends
    const successfulDevices = devices.filter((_, index) => results[index]);
    if (successfulDevices.length > 0) {
      await prisma.pushNotificationDevice.updateMany({
        where: {
          id: { in: successfulDevices.map((d) => d.id) },
        },
        data: {
          lastUsedAt: new Date(),
        },
      });
    }

    // Remove inactive devices (tokens that failed)
    const failedDevices = devices.filter((_, index) => !results[index]);
    if (failedDevices.length > 0) {
      await prisma.pushNotificationDevice.updateMany({
        where: {
          id: { in: failedDevices.map((d) => d.id) },
        },
        data: {
          isActive: false,
        },
      });
    }

    const sent = results.filter((r) => r).length;
    const failed = results.filter((r) => !r).length;

    return { sent, failed };
  } catch (error) {
    console.error('Error sending push notification to user:', error);
    return { sent: 0, failed: 0 };
  }
}

/**
 * Send push notification to multiple users
 */
export async function sendPushNotificationToUsers(
  userIds: string[],
  title: string,
  body: string,
  data?: any,
  options?: {
    sound?: 'default';
    badge?: number;
    priority?: 'default' | 'normal' | 'high';
    channelId?: string;
  }
): Promise<{ sent: number; failed: number }> {
  const results = await Promise.all(
    userIds.map((userId) =>
      sendPushNotificationToUser(userId, title, body, data, options)
    )
  );

  const totalSent = results.reduce((sum, r) => sum + r.sent, 0);
  const totalFailed = results.reduce((sum, r) => sum + r.failed, 0);

  return { sent: totalSent, failed: totalFailed };
}

/**
 * Get badge count for a user (unread notifications)
 */
export async function getUserBadgeCount(userId: string): Promise<number> {
  try {
    const count = await prisma.notification.count({
      where: {
        userId,
        read: false,
      },
    });
    return count;
  } catch (error) {
    console.error('Error getting badge count:', error);
    return 0;
  }
}
