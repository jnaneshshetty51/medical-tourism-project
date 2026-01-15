/**
 * Real-time Events Service
 * Emits Socket.io events for dashboard updates and notifications
 */

import { Server as SocketIOServer } from 'socket.io';

let ioInstance: SocketIOServer | null = null;

/**
 * Initialize the Socket.io instance
 */
export function initializeEventsService(io: SocketIOServer) {
  ioInstance = io;
  console.log('✅ Real-time events service initialized');
}

/**
 * Get the Socket.io instance
 */
export function getIO(): SocketIOServer | null {
  return ioInstance;
}

/**
 * Emit event to a specific user
 */
export function emitToUser(userId: string, event: string, data: any) {
  if (!ioInstance) {
    console.warn('⚠️ Socket.io instance not initialized, skipping event:', event);
    return;
  }

  // Find all sockets for this user
  const sockets = ioInstance.sockets.sockets;
  let emitted = false;

  sockets.forEach((socket) => {
    const socketUserId = socket.data?.user?.userId;
    if (socketUserId === userId) {
      socket.emit(event, data);
      emitted = true;
    }
  });

  if (emitted) {
    console.log(`📡 Emitted ${event} to user ${userId}`);
  }
}

/**
 * Emit event to all users in a room (e.g., case room)
 */
export function emitToRoom(roomId: string, event: string, data: any) {
  if (!ioInstance) {
    console.warn('⚠️ Socket.io instance not initialized, skipping event:', event);
    return;
  }

  ioInstance.to(roomId).emit(event, data);
  console.log(`📡 Emitted ${event} to room ${roomId}`);
}

/**
 * Emit case update event
 */
export function emitCaseUpdate(caseId: string, patientId: string, data?: any) {
  emitToUser(patientId, 'case:updated', {
    caseId,
    ...data,
  });
  
  // Also emit to case room if exists
  emitToRoom(`case:${caseId}`, 'case:updated', {
    caseId,
    ...data,
  });
}

/**
 * Emit quote created event
 */
export function emitQuoteCreated(caseId: string, quoteId: string, patientId: string, data?: any) {
  emitToUser(patientId, 'quote:created', {
    caseId,
    quoteId,
    ...data,
  });
  
  emitToRoom(`case:${caseId}`, 'quote:created', {
    caseId,
    quoteId,
    ...data,
  });
}

/**
 * Emit new message event
 */
export function emitNewMessage(caseId: string, messageId: string, recipientId: string, data?: any) {
  emitToUser(recipientId, 'message:new', {
    caseId,
    messageId,
    ...data,
  });
  
  emitToRoom(`case:${caseId}`, 'message:new', {
    caseId,
    messageId,
    ...data,
  });
}

/**
 * Emit new notification event
 */
export function emitNewNotification(notificationId: string, userId: string, data?: any) {
  emitToUser(userId, 'notification:new', {
    notificationId,
    ...data,
  });
}

/**
 * Emit appointment update event
 */
export function emitAppointmentUpdate(
  appointmentId: string,
  caseId: string,
  patientId: string,
  data?: any
) {
  emitToUser(patientId, 'appointment:updated', {
    appointmentId,
    caseId,
    ...data,
  });
  
  emitToRoom(`case:${caseId}`, 'appointment:updated', {
    appointmentId,
    caseId,
    ...data,
  });
}

/**
 * Emit payment update event
 */
export function emitPaymentUpdate(
  paymentId: string,
  caseId: string,
  patientId: string,
  data?: any
) {
  emitToUser(patientId, 'payment:updated', {
    paymentId,
    caseId,
    ...data,
  });
  
  emitToRoom(`case:${caseId}`, 'payment:updated', {
    paymentId,
    caseId,
    ...data,
  });
}

/**
 * Emit dashboard update event to admin users
 */
export function emitDashboardUpdate(userId: string, data?: any) {
  emitToUser(userId, 'dashboard:update', {
    timestamp: new Date().toISOString(),
    ...data,
  });
}

/**
 * Emit new alert to admin users
 */
export function emitNewAlert(userId: string, alert: any) {
  emitToUser(userId, 'alert:new', {
    alert,
    timestamp: new Date().toISOString(),
  });
}
