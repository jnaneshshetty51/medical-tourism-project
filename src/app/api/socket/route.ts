import { Server as NetServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const config = {
  api: {
    bodyParser: false,
  },
};

const SocketHandler = (req: any, res: any) => {
  if (res.socket.server.io) {
    console.log('Socket is already running');
  } else {
    console.log('Socket is initializing');
    const io = new SocketIOServer(res.socket.server);
    res.socket.server.io = io;

    io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);

      // Join or create conversation
      socket.on('join-conversation', async (userData: {
        userId?: string;
        name: string;
        email?: string;
      }) => {
        try {
          let conversation;

          if (userData.userId) {
            // Find existing conversation for logged-in user
            conversation = await prisma.chatConversation.findFirst({
              where: {
                patientId: userData.userId,
                status: 'ACTIVE',
              },
              include: {
                messages: {
                  orderBy: { createdAt: 'asc' },
                  take: 50,
                },
              },
            });

            if (!conversation) {
              // Create new conversation
              conversation = await prisma.chatConversation.create({
                data: {
                  patientId: userData.userId,
                  status: 'ACTIVE',
                },
                include: {
                  messages: true,
                },
              });
            }
          } else {
            // Guest user - create or find by email
            conversation = await prisma.chatConversation.findFirst({
              where: {
                guestEmail: userData.email,
                status: 'ACTIVE',
              },
              include: {
                messages: {
                  orderBy: { createdAt: 'asc' },
                  take: 50,
                },
              },
            });

            if (!conversation) {
              conversation = await prisma.chatConversation.create({
                data: {
                  guestEmail: userData.email,
                  guestName: userData.name,
                  status: 'ACTIVE',
                },
                include: {
                  messages: true,
                },
              });
            }
          }

          socket.join(conversation.id);
          socket.emit('conversation-joined', {
            conversationId: conversation.id,
            messages: conversation.messages,
          });

          console.log(`User joined conversation: ${conversation.id}`);
        } catch (error) {
          console.error('Error joining conversation:', error);
          socket.emit('error', { message: 'Failed to join conversation' });
        }
      });

      // Send message
      socket.on('send-message', async (data: {
        conversationId: string;
        message: string;
        messageType?: string;
        fileUrl?: string;
        fileName?: string;
        fileSize?: number;
        senderName: string;
        senderType: string;
        senderId?: string;
      }) => {
        try {
          const newMessage = await prisma.chatMessage.create({
            data: {
              conversationId: data.conversationId,
              senderId: data.senderId,
              senderName: data.senderName,
              senderType: data.senderType,
              message: data.message,
              messageType: data.messageType || 'TEXT',
              fileUrl: data.fileUrl,
              fileName: data.fileName,
              fileSize: data.fileSize,
            },
          });

          // Update conversation's lastMessageAt
          await prisma.chatConversation.update({
            where: { id: data.conversationId },
            data: { lastMessageAt: new Date() },
          });

          // Broadcast to all clients in the conversation
          io.to(data.conversationId).emit('new-message', newMessage);

          console.log(`Message sent in conversation: ${data.conversationId}`);
        } catch (error) {
          console.error('Error sending message:', error);
          socket.emit('error', { message: 'Failed to send message' });
        }
      });

      // Typing indicator
      socket.on('typing', (data: { conversationId: string; isTyping: boolean }) => {
        socket.to(data.conversationId).emit('typing-indicator', {
          isTyping: data.isTyping,
          userName: 'Support',
        });
      });

      // Mark message as read
      socket.on('mark-read', async (data: { messageId: string }) => {
        try {
          await prisma.chatMessage.update({
            where: { id: data.messageId },
            data: { isRead: true, readAt: new Date() },
          });

          socket.emit('message-read', { messageId: data.messageId });
        } catch (error) {
          console.error('Error marking message as read:', error);
        }
      });

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
      });
    });
  }
  res.end();
};

export default SocketHandler;

