/**
 * Doctor App - Push Notifications Service
 * Handles device registration, notification permissions, and notification handling
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
// Note: apiClient import removed to avoid circular dependency
// Use notificationsService from api/notifications.ts instead

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface PushNotificationToken {
  token: string;
  deviceId: string;
  platform: 'ios' | 'android' | 'web';
}

/**
 * Request notification permissions
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    // Check if running on physical device
    const isDevice = Platform.OS !== 'web';
    if (!isDevice) {
      console.warn('Must use physical device for Push Notifications');
      return false;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Failed to get push token for push notification!');
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
}

/**
 * Register device for push notifications
 */
export async function registerForPushNotifications(): Promise<string | null> {
  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      return null;
    }

    // Get device token
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
    });

    const token = tokenData.data;

    // Get device info
    const deviceId = Platform.OS === 'ios' ? 'ios-device' : Platform.OS === 'android' ? 'android-device' : 'web';
    const platform = Platform.OS as 'ios' | 'android' | 'web';

    // Register with backend
    try {
      const { notificationsService } = await import('./api/notifications');
      await notificationsService.registerDevice({
        token,
        deviceId,
        platform,
      });
      if (__DEV__) console.log('✅ Device registered for push notifications');
    } catch (error) {
      console.error('Failed to register device with backend:', error);
      // Continue anyway - token is still valid
    }

    return token;
  } catch (error) {
    console.error('Error registering for push notifications:', error);
    return null;
  }
}

/**
 * Unregister device from push notifications
 */
export async function unregisterDevice(): Promise<void> {
  try {
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
    });

    const { notificationsService } = await import('./api/notifications');
    await notificationsService.unregisterDevice(tokenData.data);
    if (__DEV__) console.log('✅ Device unregistered from push notifications');
  } catch (error) {
    console.error('Error unregistering device:', error);
  }
}

/**
 * Setup notification listeners
 */
export function setupNotificationListeners(
  onNotificationReceived: (notification: Notifications.Notification) => void,
  onNotificationTapped: (response: Notifications.NotificationResponse) => void
) {
  // Listener for notifications received while app is foregrounded
  const receivedListener = Notifications.addNotificationReceivedListener((notification) => {
    if (__DEV__) console.log('📬 Notification received:', notification);
    onNotificationReceived(notification);
  });

  // Listener for when user taps on notification
  const responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
    if (__DEV__) console.log('👆 Notification tapped:', response);
    onNotificationTapped(response);
  });

  return {
    remove: () => {
      Notifications.removeNotificationSubscription(receivedListener);
      Notifications.removeNotificationSubscription(responseListener);
    },
  };
}

/**
 * Handle notification tap - navigate to relevant screen
 */
export function handleNotificationNavigation(
  notification: Notifications.Notification,
  router: any
) {
  const data = notification.request.content.data;

  if (data?.caseId) {
    router.push(`/(tabs)/cases/${data.caseId}`);
  } else if (data?.appointmentId) {
    router.push(`/(tabs)/appointments/${data.appointmentId}`);
  } else if (data?.messageId) {
    router.push(`/(tabs)/messages/${data.caseId}`);
  } else {
    // Default to notifications screen
    router.push('/(tabs)/notifications');
  }
}

/**
 * Schedule a local notification (for testing or reminders)
 */
export async function scheduleLocalNotification(
  title: string,
  body: string,
  data?: any,
  trigger?: Notifications.NotificationTriggerInput
) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      sound: true,
    },
    trigger: trigger || null, // null = immediate
  });
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/**
 * Get notification badge count
 */
export async function getBadgeCount(): Promise<number> {
  return await Notifications.getBadgeCountAsync();
}

/**
 * Set notification badge count
 */
export async function setBadgeCount(count: number) {
  await Notifications.setBadgeCountAsync(count);
}
