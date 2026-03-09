/**
 * Custom Next.js server with Socket.IO for real-time messaging.
 * 
 * Usage (development):
 *   node server.js
 *
 * Usage (production with Docker):
 *   NODE_ENV=production node server.js
 *
 * Start script: Add to package.json:
 *   "dev:socket": "tsx server.ts",
 *   "start:socket": "node server.js"
 */

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');
const { getToken, decode } = require('next-auth/jwt');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.prepare().then(() => {
    const httpServer = createServer(async (req, res) => {
        const parsedUrl = parse(req.url, true);
        await handle(req, res, parsedUrl);
    });

    const io = new Server(httpServer, {
        cors: {
            origin: process.env.NEXTAUTH_URL || 'http://localhost:3000',
            methods: ['GET', 'POST'],
            credentials: true,
        },
        transports: ['websocket', 'polling'],
    });

    // Auth middleware for Socket.IO
    // Supports both web (cookie/session) and mobile (handshake auth token) clients.
    io.use(async (socket, next) => {
        const secret = process.env.NEXTAUTH_SECRET || 'development-secret-change-in-production';
        try {
            // First try mobile auth: token passed in socket handshake (Bearer JWT)
            const bearerToken = socket.handshake.auth?.token;
            if (bearerToken) {
                const decoded = await decode({ token: bearerToken, secret });
                if (decoded?.id || decoded?.sub) {
                    socket.data.userId = decoded.id || decoded.sub;
                    socket.data.role = decoded.role;
                    return next();
                }
            }

            // Fallback: web session via cookie (getToken reads the NextAuth session cookie)
            const req = socket.request;
            const token = await getToken({ req, secret });
            if (token?.id || token?.sub) {
                socket.data.userId = token.id || token.sub;
                socket.data.role = token.role;
                return next();
            }

            return next(new Error('Authentication required'));
        } catch (err) {
            next(new Error('Authentication error'));
        }
    });

    // Track online users: Map<userId, socketId[]>
    const onlineUsers = new Map();

    io.on('connection', (socket) => {
        const userId = socket.data.userId;
        console.log(`[Socket.IO] User connected: ${userId} (${socket.id})`);

        // Track online status
        if (!onlineUsers.has(userId)) {
            onlineUsers.set(userId, []);
        }
        onlineUsers.get(userId).push(socket.id);
        socket.broadcast.emit('user:online', { userId });

        // Join case rooms (user joins rooms for all their cases)
        socket.on('join:case', (caseId) => {
            socket.join(`case:${caseId}`);
        });

        socket.on('leave:case', (caseId) => {
            socket.leave(`case:${caseId}`);
        });

        // New message event — broadcast to all participants in the case room
        socket.on('message:send', (data) => {
            const { caseId, message } = data;
            if (!caseId || !message) return;
            // Broadcast to other participants in the case room
            socket.to(`case:${caseId}`).emit('message:new', {
                ...message,
                senderId: userId,
            });
        });

        // Typing indicator
        socket.on('typing:start', ({ caseId }) => {
            socket.to(`case:${caseId}`).emit('typing:start', { userId, caseId });
        });

        socket.on('typing:stop', ({ caseId }) => {
            socket.to(`case:${caseId}`).emit('typing:stop', { userId, caseId });
        });

        // Read receipt
        socket.on('message:read', ({ caseId, messageId }) => {
            socket.to(`case:${caseId}`).emit('message:read', { userId, messageId });
        });

        // Notification broadcast helper
        socket.on('notify:user', ({ targetUserId, notification }) => {
            const targetSockets = onlineUsers.get(targetUserId) || [];
            for (const sid of targetSockets) {
                io.to(sid).emit('notification:new', notification);
            }
        });

        // Cleanup on disconnect
        socket.on('disconnect', () => {
            const sockets = onlineUsers.get(userId) || [];
            const remaining = sockets.filter((sid) => sid !== socket.id);
            if (remaining.length === 0) {
                onlineUsers.delete(userId);
                socket.broadcast.emit('user:offline', { userId });
            } else {
                onlineUsers.set(userId, remaining);
            }
            console.log(`[Socket.IO] User disconnected: ${userId}`);
        });
    });

    // Expose io instance globally for use in API routes
    global.io = io;

    httpServer.listen(PORT, () => {
        console.log(`> Ready on http://localhost:${PORT} (with Socket.IO)`);
    });
});
