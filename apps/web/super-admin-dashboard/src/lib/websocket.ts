/**
 * Socket.io Client for Real-Time Updates
 */

import { io, Socket } from 'socket.io-client';

class SocketIOClient {
  private socket: Socket | null = null;
  private url: string;
  private token: string | null = null;
  private userId: string | null = null;
  private userRole: string | null = null;

  constructor(url: string) {
    this.url = url;
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('auth_token', token);
      } else {
        localStorage.removeItem('auth_token');
      }
    }
  }

  setUserInfo(userId: string | null, role: string | null) {
    this.userId = userId;
    this.userRole = role;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        if (this.socket?.connected) {
          resolve();
          return;
        }

        // Disconnect existing socket if any
        if (this.socket) {
          this.socket.disconnect();
        }

        this.socket = io(this.url, {
          path: '/socket.io',
          transports: ['websocket', 'polling'],
          auth: {
            token: this.token || '',
            userId: this.userId || '',
            role: this.userRole || '',
          },
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5,
        });

        this.socket.on('connect', () => {
          console.log('✅ Socket.io connected:', this.socket?.id);
          
          // Join user room for real-time updates
          if (this.userId) {
            this.socket.emit('join', {
              userId: this.userId,
              role: this.userRole || 'ADMIN',
            });
          }
          
          resolve();
        });

        this.socket.on('disconnect', (reason) => {
          console.log('❌ Socket.io disconnected:', reason);
        });

        this.socket.on('connect_error', (error) => {
          console.error('❌ Socket.io connection error:', error);
          reject(error);
        });

        this.socket.on('error', (error) => {
          console.error('❌ Socket.io error:', error);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  on(event: string, handler: (data: any) => void): () => void {
    if (!this.socket) {
      console.warn('Socket not connected, cannot listen to event:', event);
      return () => {};
    }

    this.socket.on(event, handler);

    // Return unsubscribe function
    return () => {
      if (this.socket) {
        this.socket.off(event, handler);
      }
    };
  }

  off(event: string, handler?: (data: any) => void) {
    if (!this.socket) return;
    
    if (handler) {
      this.socket.off(event, handler);
    } else {
      this.socket.off(event);
    }
  }

  emit(event: string, data: any) {
    if (this.socket && this.socket.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Socket not connected, cannot emit event:', event);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket !== null && this.socket.connected;
  }
}

// Create singleton instance
// Socket.io runs on the realtime server (port 3002 by default)
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
const REALTIME_URL = process.env.NEXT_PUBLIC_REALTIME_URL || API_URL.replace(':3000', ':3002');
export const wsClient = new SocketIOClient(REALTIME_URL);
