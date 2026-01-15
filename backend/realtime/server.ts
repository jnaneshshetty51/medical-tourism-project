/**
 * Standalone WebRTC Signaling Server
 */

import { createServer } from 'http';
import { initializeSignalingServer } from './signaling-server';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.REALTIME_PORT || 3002;
const httpServer = createServer();

// Initialize Socket.io signaling server
const io = initializeSignalingServer(httpServer);

httpServer.listen(PORT, () => {
  console.log(`🎥 WebRTC Signaling Server running on port ${PORT}`);
  console.log(`📡 Socket.io path: /socket.io`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export { io };
