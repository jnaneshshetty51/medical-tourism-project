'use client';

import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { wsClient } from '@/lib/websocket';
import { apiClient } from '@/lib/api/client';
import { useAuth } from '@/contexts/AuthContext';

export function useWebSocket() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isConnectedRef = useRef(false);
  const unsubscribeRefs = useRef<Array<() => void>>([]);

  useEffect(() => {
    const token = apiClient.getToken();
    if (!token || !user) {
      return;
    }

    wsClient.setToken(token);
    wsClient.setUserInfo(user.id, user.role || 'SUPER_ADMIN');

    const connect = async () => {
      try {
        await wsClient.connect();
        isConnectedRef.current = true;

        // Listen for case updates (matches backend event: case:updated)
        const unsubscribeCaseUpdate = wsClient.on('case:updated', (data) => {
          console.log('📦 Case updated via Socket.io:', data);
          queryClient.invalidateQueries({ queryKey: ['cases'] });
          queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        });
        unsubscribeRefs.current.push(unsubscribeCaseUpdate);

        // Listen for alerts (matches backend event: alert:new)
        const unsubscribeAlert = wsClient.on('alert:new', (data) => {
          console.log('🚨 New alert via Socket.io:', data);
          queryClient.invalidateQueries({ queryKey: ['dashboard'] });
          // You could also show a toast notification here
        });
        unsubscribeRefs.current.push(unsubscribeAlert);

        // Listen for notifications (matches backend event: notification:new)
        const unsubscribeNotification = wsClient.on('notification:new', (data) => {
          console.log('🔔 New notification via Socket.io:', data);
          queryClient.invalidateQueries({ queryKey: ['notifications'] });
        });
        unsubscribeRefs.current.push(unsubscribeNotification);

        // Listen for dashboard updates (matches backend event: dashboard:update)
        const unsubscribeDashboard = wsClient.on('dashboard:update', (data) => {
          console.log('📊 Dashboard update via Socket.io:', data);
          queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        });
        unsubscribeRefs.current.push(unsubscribeDashboard);
      } catch (error) {
        console.error('Socket.io connection failed:', error);
        isConnectedRef.current = false;
      }
    };

    connect();

    return () => {
      // Unsubscribe from all events
      unsubscribeRefs.current.forEach(unsubscribe => unsubscribe());
      unsubscribeRefs.current = [];
      
      wsClient.disconnect();
      isConnectedRef.current = false;
    };
  }, [queryClient, user]);

  return {
    isConnected: isConnectedRef.current,
    send: (data: any) => wsClient.emit('message', data),
  };
}
