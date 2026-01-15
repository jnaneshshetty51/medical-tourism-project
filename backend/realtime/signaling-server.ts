/**
 * WebRTC Signaling Server
 * Handles WebRTC peer connection signaling for video consultations
 */

import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { rateLimitMiddleware } from './middleware/rate-limit';
import { trackCallStart, trackCallEnd, logCallError } from './utils/analytics';
import { initializeEventsService } from './events-service';

interface SocketUser {
  userId: string;
  role: 'doctor' | 'patient';
  roomId: string;
  socketId: string;
}

interface Room {
  roomId: string;
  appointmentId: string;
  doctor?: SocketUser;
  patient?: SocketUser;
  createdAt: Date;
}

const rooms = new Map<string, Room>();

export function initializeSignalingServer(httpServer: HTTPServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    path: '/socket.io',
  });

  // Apply rate limiting
  io.use(rateLimitMiddleware());

  io.use(async (socket, next) => {
    // Authenticate socket connection
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    // Verify token and get user info
    // In production, verify JWT token here
    try {
      // For now, accept token from auth
      const userId = socket.handshake.auth.userId;
      const role = socket.handshake.auth.role;

      if (!userId || !role) {
        return next(new Error('User information required'));
      }

      socket.data.user = { userId, role };
      next();
    } catch (error) {
      logCallError('unknown', error as Error, { action: 'authentication' });
      next(new Error('Invalid token'));
    }
  });

  // Initialize real-time events service
  initializeEventsService(io);

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    // Handle general 'join' event for real-time updates (not just video calls)
    socket.on('join', async (data: { userId: string; role: string }) => {
      const { userId, role } = data;
      const socketUserId = socket.data?.user?.userId;
      
      // Verify user matches
      if (socketUserId !== userId) {
        socket.emit('error', { message: 'User mismatch' });
        return;
      }
      
      // Join user-specific room for real-time updates
      socket.join(`user:${userId}`);
      
      // Join case rooms if user has active cases
      if (role === 'PATIENT' || role === 'patient') {
        try {
          const cases = await prisma.case.findMany({
            where: { patientId: userId },
            select: { id: true },
          });
          
          cases.forEach((c) => {
            socket.join(`case:${c.id}`);
          });
          
          console.log(`✅ User ${userId} joined ${cases.length} case rooms`);
        } catch (error) {
          console.error('Error joining case rooms:', error);
        }
      }
      
      socket.emit('joined', { userId, role });
    });

    // Join video call room
    socket.on('join-room', async (data: { roomId: string; appointmentId: string }) => {
      const { roomId, appointmentId } = data;
      const user = socket.data.user;

      if (!user || !roomId || !appointmentId) {
        socket.emit('error', { message: 'Missing required data' });
        return;
      }

      // Verify appointment access
      try {
        const appointment = await prisma.appointment.findUnique({
          where: { id: appointmentId },
          include: {
            case: {
              include: {
                patient: true,
                assignedTo: true,
              },
            },
          },
        });

        if (!appointment) {
          socket.emit('error', { message: 'Appointment not found' });
          return;
        }

        // Verify user has access to this appointment
        const isPatient = user.role === 'patient' && appointment.case.patientId === user.userId;
        const isDoctor = user.role === 'doctor' && appointment.case.assignedTo?.id === user.userId;

        if (!isPatient && !isDoctor) {
          socket.emit('error', { message: 'Access denied' });
          return;
        }

        // Join socket room
        socket.join(roomId);

        // Get or create room
        let room = rooms.get(roomId);
        if (!room) {
          room = {
            roomId,
            appointmentId,
            createdAt: new Date(),
          };
          rooms.set(roomId, room);
        }

        // Add user to room
        const socketUser: SocketUser = {
          userId: user.userId,
          role: user.role,
          roomId,
          socketId: socket.id,
        };

        if (user.role === 'doctor') {
          room.doctor = socketUser;
        } else {
          room.patient = socketUser;
        }

        // Determine if user should be in waiting room
        const shouldBeInWaitingRoom = user.role === 'patient' && !room.doctor;
        
        socket.emit('joined-room', {
          roomId,
          role: user.role,
          inWaitingRoom: shouldBeInWaitingRoom,
        });

        // Notify other participant if they're already in the room
        const otherParticipant = user.role === 'doctor' ? room.patient : room.doctor;
        if (otherParticipant) {
          io.to(otherParticipant.socketId).emit('participant-joined', {
            userId: user.userId,
            role: user.role,
          });

          // If doctor joined and patient was waiting, admit them
          if (user.role === 'doctor' && room.patient) {
            io.to(room.patient.socketId).emit('admitted-from-waiting-room');
          }
        }

        // Update appointment status
        await prisma.appointment.update({
          where: { id: appointmentId },
          data: { status: 'IN_PROGRESS' },
        });

        // Track call start
        await trackCallStart({
          appointmentId,
          roomId,
          doctorId: user.role === 'doctor' ? user.userId : undefined,
          patientId: user.role === 'patient' ? user.userId : undefined,
        });
      } catch (error) {
        console.error('Error joining room:', error);
        socket.emit('error', { message: 'Failed to join room' });
      }
    });

    // WebRTC signaling: Offer
    socket.on('offer', (data: { roomId: string; offer: RTCSessionDescriptionInit }) => {
      const room = rooms.get(data.roomId);
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }

      const otherParticipant =
        socket.data.user.role === 'doctor' ? room.patient : room.doctor;

      if (otherParticipant) {
        io.to(otherParticipant.socketId).emit('offer', {
          offer: data.offer,
          from: socket.data.user.userId,
        });
      }
    });

    // WebRTC signaling: Answer
    socket.on('answer', (data: { roomId: string; answer: RTCSessionDescriptionInit }) => {
      const room = rooms.get(data.roomId);
      if (!room) {
        socket.emit('error', { message: 'Room not found' });
        return;
      }

      const otherParticipant =
        socket.data.user.role === 'doctor' ? room.patient : room.doctor;

      if (otherParticipant) {
        io.to(otherParticipant.socketId).emit('answer', {
          answer: data.answer,
          from: socket.data.user.userId,
        });
      }
    });

    // WebRTC signaling: ICE Candidate
    socket.on('ice-candidate', (data: { roomId: string; candidate: RTCIceCandidateInit }) => {
      const room = rooms.get(data.roomId);
      if (!room) {
        return;
      }

      const otherParticipant =
        socket.data.user.role === 'doctor' ? room.patient : room.doctor;

      if (otherParticipant) {
        io.to(otherParticipant.socketId).emit('ice-candidate', {
          candidate: data.candidate,
          from: socket.data.user.userId,
        });
      }
    });

    // Toggle video/audio
    socket.on('media-toggle', (data: { roomId: string; type: 'video' | 'audio'; enabled: boolean }) => {
      const room = rooms.get(data.roomId);
      if (!room) {
        return;
      }

      const otherParticipant =
        socket.data.user.role === 'doctor' ? room.patient : room.doctor;

      if (otherParticipant) {
        io.to(otherParticipant.socketId).emit('media-toggle', {
          type: data.type,
          enabled: data.enabled,
          from: socket.data.user.userId,
        });
      }
    });

    // Chat message
    socket.on('chat-message', (data: { roomId: string; id: string; senderId: string; message: string; timestamp: string }) => {
      const room = rooms.get(data.roomId);
      if (!room) return;

      const otherParticipant =
        socket.data.user.role === 'doctor' ? room.patient : room.doctor;

      if (otherParticipant) {
        io.to(otherParticipant.socketId).emit('chat-message', {
          id: data.id,
          senderId: data.senderId,
          message: data.message,
          timestamp: data.timestamp,
        });
      }
    });

    // Screen sharing
    socket.on('screen-share-started', (data: { roomId: string }) => {
      const room = rooms.get(data.roomId);
      if (!room) return;

      const otherParticipant =
        socket.data.user.role === 'doctor' ? room.patient : room.doctor;

      if (otherParticipant) {
        io.to(otherParticipant.socketId).emit('screen-share-started');
      }
    });

    socket.on('screen-share-stopped', (data: { roomId: string }) => {
      const room = rooms.get(data.roomId);
      if (!room) return;

      const otherParticipant =
        socket.data.user.role === 'doctor' ? room.patient : room.doctor;

      if (otherParticipant) {
        io.to(otherParticipant.socketId).emit('screen-share-stopped');
      }
    });

    // Recording
    socket.on('recording-started', (data: { roomId: string; appointmentId: string }) => {
      const room = rooms.get(data.roomId);
      if (!room) return;

      const otherParticipant =
        socket.data.user.role === 'doctor' ? room.patient : room.doctor;

      if (otherParticipant) {
        io.to(otherParticipant.socketId).emit('recording-started', {
          appointmentId: data.appointmentId,
        });
      }
    });

    socket.on('recording-stopped', (data: { roomId: string; appointmentId: string }) => {
      const room = rooms.get(data.roomId);
      if (!room) return;

      const otherParticipant =
        socket.data.user.role === 'doctor' ? room.patient : room.doctor;

      if (otherParticipant) {
        io.to(otherParticipant.socketId).emit('recording-stopped', {
          appointmentId: data.appointmentId,
        });
      }
    });

    // Waiting room (doctor admits patient)
    socket.on('admit-from-waiting-room', (data: { roomId: string }) => {
      const room = rooms.get(data.roomId);
      if (!room || socket.data.user.role !== 'doctor') return;

      if (room.patient) {
        io.to(room.patient.socketId).emit('admitted-from-waiting-room');
      }
    });

    // End call
    socket.on('end-call', async (data: { roomId: string; appointmentId: string }) => {
      const room = rooms.get(data.roomId);
      if (!room) {
        return;
      }

      const otherParticipant =
        socket.data.user.role === 'doctor' ? room.patient : room.doctor;

      if (otherParticipant) {
        io.to(otherParticipant.socketId).emit('call-ended', {
          from: socket.data.user.userId,
        });
      }

      // Update appointment status
      try {
        await prisma.appointment.update({
          where: { id: data.appointmentId },
          data: { status: 'COMPLETED' },
        });

        // Track call end
        await trackCallEnd({
          roomId: data.roomId,
          status: 'completed',
        });
      } catch (error) {
        logCallError(data.roomId, error as Error, { action: 'end-call' });
        console.error('Error updating appointment:', error);
      }

      // Clean up room
      rooms.delete(data.roomId);
      socket.leave(data.roomId);
    });

    // Disconnect
    socket.on('disconnect', async () => {
      console.log('Client disconnected:', socket.id);

      // Track abandoned call if still active
      for (const [roomId, room] of rooms.entries()) {
        if (room.doctor?.socketId === socket.id || room.patient?.socketId === socket.id) {
          const isLastParticipant = !room.doctor || !room.patient;
          if (isLastParticipant) {
            await trackCallEnd({
              roomId,
              status: 'abandoned',
            });
          }
        }
      }

      // Find and clean up rooms
      for (const [roomId, room] of rooms.entries()) {
        if (room.doctor?.socketId === socket.id || room.patient?.socketId === socket.id) {
          const otherParticipant =
            socket.data.user.role === 'doctor' ? room.patient : room.doctor;

          if (otherParticipant) {
            io.to(otherParticipant.socketId).emit('participant-left', {
              userId: socket.data.user.userId,
            });
          }

          // Clean up room if both participants left
          if (socket.id === room.doctor?.socketId) {
            room.doctor = undefined;
          } else {
            room.patient = undefined;
          }

          if (!room.doctor && !room.patient) {
            rooms.delete(roomId);
          }
        }
      }
    });
  });

  return io;
}
