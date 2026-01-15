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

    // Get Socket.io server URL from API client base URL
    const apiUrl = apiClient.defaults.baseURL || 'http://localhost:3000';
    // Socket.io uses the same protocol as the API, just different port
    const socketUrl = apiUrl.replace(':3000', ':3002').replace(':3001', ':3002');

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
      console.log('✅ Socket.io connected:', socket.id);
      setIsConnected(true);
      
      // Join user-specific room for real-time updates
      socket.emit('join', {
        userId: user.id,
        role: user.role || 'SUPER_ADMIN',
      });
    });

    socket.on('disconnect', (reason) => {
      console.log('❌ Socket.io disconnected:', reason);
      setIsConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket.io connection error:', error);
      setIsConnected(false);
    });

    socket.on('reconnect', (attemptNumber) => {
      console.log('✅ Socket.io reconnected after', attemptNumber, 'attempts');
      setIsConnected(true);
      
      // Rejoin room after reconnection
      socket.emit('join', {
        userId: user.id,
        role: user.role || 'SUPER_ADMIN',
      });
    });

    return () => {
      console.log('🔌 Disconnecting Socket.io...');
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
