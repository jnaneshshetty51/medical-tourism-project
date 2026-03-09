/**
 * Doctor App - Push Notifications Hook
 * Manages notification registration and handling
 */

import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import {
  registerForPushNotifications,
  setupNotificationListeners,
  handleNotificationNavigation,
  setBadgeCount,
} from '../services/notifications';
import { notificationsService } from '../services/api/notifications';
import * as Notifications from 'expo-notifications';

export function useNotifications() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuthStore();
  const listenersRef = useRef<{ remove: () => void } | null>(null);

  // Register for push notifications when user is authenticated
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    let mounted = true;

    const initializeNotifications = async () => {
      try {
        // Register device
        const token = await registerForPushNotifications();
        if (!token) {
          console.warn('Failed to register for push notifications');
          return;
        }

        // Setup notification listeners
        if (mounted) {
          listenersRef.current = setupNotificationListeners(
            // Handle notification received
            async (notification) => {
              if (__DEV__) console.log('📬 Notification received:', notification);
              
              // Update badge count
              const { unreadCount } = await notificationsService.getAll();
              await setBadgeCount(unreadCount);

              // Invalidate queries to refresh data
              queryClient.invalidateQueries({ queryKey: ['doctor-notifications'] });
              
              // Invalidate relevant queries based on notification type
              const data = notification.request.content.data;
              if (data?.caseId) {
                queryClient.invalidateQueries({ queryKey: ['doctor-cases'] });
                queryClient.invalidateQueries({ queryKey: ['doctor-case', data.caseId] });
              }
              if (data?.appointmentId) {
                queryClient.invalidateQueries({ queryKey: ['doctor-appointments'] });
              }
              if (data?.messageId) {
                queryClient.invalidateQueries({ queryKey: ['doctor-messages'] });
                queryClient.invalidateQueries({ queryKey: ['doctor-conversations'] });
              }
            },
            // Handle notification tapped
            (response) => {
              if (__DEV__) console.log('👆 Notification tapped:', response);
              handleNotificationNavigation(response.notification, router);
              
              // Mark as read if needed
              const notificationId = response.notification.request.content.data?.notificationId;
              if (notificationId) {
                notificationsService.markAsRead(notificationId as any).catch(console.error);
              }
            }
          );
        }
      } catch (error) {
        console.error('Error initializing notifications:', error);
      }
    };

    initializeNotifications();

    return () => {
      mounted = false;
      if (listenersRef.current) {
        listenersRef.current.remove();
      }
    };
  }, [isAuthenticated, user, router, queryClient]);

  // Update badge count periodically
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const updateBadge = async () => {
      try {
        const { unreadCount } = await notificationsService.getAll();
        await setBadgeCount(unreadCount);
      } catch (error) {
        console.error('Error updating badge count:', error);
      }
    };

    // Update immediately
    updateBadge();

    // Update every 30 seconds
    const interval = setInterval(updateBadge, 30000);

    return () => clearInterval(interval);
  }, [isAuthenticated, user]);
}
