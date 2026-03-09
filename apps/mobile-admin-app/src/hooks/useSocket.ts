/**
 * Socket.io Hook for Real-time Updates
 * Connects to the backend Socket.io server for real-time dashboard updates
 */

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import apiClient from '../services/api/client';

export function useSocket() {
  const { token, user } = useAuthStore();
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!token || !user) {
      return;
    }

    // Socket.IO is embedded in the same server as Next.js — same base URL, no port override.
    const socketUrl = apiClient.defaults.baseURL || 'http://localhost:3000';

    const socket = io(socketUrl, {
      auth: {
        token,
        userId: user.id,
        role: user.role || 'SUPER_ADMIN',
      },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      if (__DEV__) console.log('✅ Socket.io connected:', socket.id);
      setIsConnected(true);
      
      // Join user-specific room for real-time updates
      socket.emit('join', {
        userId: user.id,
        role: user.role || 'SUPER_ADMIN',
      });
    });

    socket.on('disconnect', (reason) => {
      if (__DEV__) console.log('❌ Socket.io disconnected:', reason);
      setIsConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket.io connection error:', error);
      setIsConnected(false);
    });

    socket.on('reconnect', (attemptNumber) => {
      if (__DEV__) console.log('✅ Socket.io reconnected after', attemptNumber, 'attempts');
      setIsConnected(true);
      
      // Rejoin room after reconnection
      socket.emit('join', {
        userId: user.id,
        role: user.role || 'SUPER_ADMIN',
      });
    });

    return () => {
      if (__DEV__) console.log('🔌 Disconnecting Socket.io...');
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [token, user]);

  return {
    socket: socketRef.current,
    isConnected,
  };
}
