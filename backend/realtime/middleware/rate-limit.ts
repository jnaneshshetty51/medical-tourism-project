/**
 * Rate Limiting Middleware for Socket.io
 */

import { Socket } from 'socket.io';

interface RateLimitConfig {
  maxConnectionsPerIP: number;
  maxEventsPerMinute: number;
  windowMs: number;
}

interface ConnectionInfo {
  ip: string;
  eventCount: number;
  firstEventTime: number;
  connections: number;
}

const connections = new Map<string, ConnectionInfo>();

const defaultConfig: RateLimitConfig = {
  maxConnectionsPerIP: parseInt(process.env.MAX_CONNECTIONS_PER_IP || '5', 10),
  maxEventsPerMinute: parseInt(process.env.MAX_EVENTS_PER_MINUTE || '60', 10),
  windowMs: 60000, // 1 minute
};

/**
 * Get client IP address
 */
function getClientIP(socket: Socket): string {
  return (
    (socket.handshake.headers['x-forwarded-for'] as string)?.split(',')[0] ||
    socket.handshake.address ||
    socket.conn.remoteAddress ||
    'unknown'
  );
}

/**
 * Rate limiting middleware for Socket.io
 */
export function rateLimitMiddleware(config: Partial<RateLimitConfig> = {}) {
  const finalConfig = { ...defaultConfig, ...config };

  return (socket: Socket, next: (err?: Error) => void) => {
    const ip = getClientIP(socket);
    const now = Date.now();

    // Get or create connection info
    let connInfo = connections.get(ip);
    if (!connInfo) {
      connInfo = {
        ip,
        eventCount: 0,
        firstEventTime: now,
        connections: 0,
      };
      connections.set(ip, connInfo);
    }

    // Check connection limit
    if (connInfo.connections >= finalConfig.maxConnectionsPerIP) {
      console.warn(`Rate limit exceeded for IP ${ip}: too many connections`);
      return next(new Error('Too many connections from this IP'));
    }

    // Increment connection count
    connInfo.connections += 1;

    // Clean up old entries periodically
    if (Math.random() < 0.01) {
      // 1% chance to clean up
      for (const [key, info] of connections.entries()) {
        if (now - info.firstEventTime > finalConfig.windowMs * 2) {
          connections.delete(key);
        }
      }
    }

    // Track events per minute
    const originalEmit = socket.emit.bind(socket);
    socket.emit = function (event: string, ...args: any[]) {
      if (event !== 'ping' && event !== 'pong') {
        // Reset window if expired
        if (now - connInfo.firstEventTime > finalConfig.windowMs) {
          connInfo.eventCount = 0;
          connInfo.firstEventTime = now;
        }

        connInfo.eventCount += 1;

        if (connInfo.eventCount > finalConfig.maxEventsPerMinute) {
          console.warn(`Rate limit exceeded for IP ${ip}: too many events`);
          socket.emit('error', { message: 'Rate limit exceeded' });
          return socket;
        }
      }

      return originalEmit(event, ...args);
    };

    // Clean up on disconnect
    socket.on('disconnect', () => {
      connInfo.connections = Math.max(0, connInfo.connections - 1);
      if (connInfo.connections === 0) {
        // Keep entry for a bit to prevent rapid reconnects
        setTimeout(() => {
          const currentInfo = connections.get(ip);
          if (currentInfo && currentInfo.connections === 0) {
            connections.delete(ip);
          }
        }, 5000);
      }
    });

    next();
  };
}
