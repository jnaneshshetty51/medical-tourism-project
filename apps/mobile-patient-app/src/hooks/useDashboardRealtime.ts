/**
 * Dashboard Real-time Updates Hook
 * Listens for real-time events and invalidates React Query cache
 */

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from './useSocket';

export function useDashboardRealtime() {
  const { socket, isConnected } = useSocket();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket || !isConnected) {
      return;
    }

    console.log('📡 Setting up real-time dashboard listeners...');

    // Listen for case updates
    const handleCaseUpdate = (data: { caseId: string }) => {
      console.log('📦 Case updated:', data.caseId);
      queryClient.invalidateQueries({ queryKey: ['patient-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['patient-cases'] });
      queryClient.invalidateQueries({ queryKey: ['patient-case-detail', data.caseId] });
    };

    // Listen for new quotes
    const handleQuoteCreated = (data: { caseId: string; quoteId: string }) => {
      console.log('💰 New quote created:', data.quoteId);
      queryClient.invalidateQueries({ queryKey: ['patient-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['patient-quotes'] });
      queryClient.invalidateQueries({ queryKey: ['patient-case-detail', data.caseId] });
    };

    // Listen for new messages
    const handleNewMessage = (data: { caseId: string; messageId: string }) => {
      console.log('💬 New message:', data.messageId);
      queryClient.invalidateQueries({ queryKey: ['patient-messages'] });
      queryClient.invalidateQueries({ queryKey: ['patient-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['patient-case-detail', data.caseId] });
    };

    // Listen for new notifications
    const handleNewNotification = (data: { notificationId: string }) => {
      console.log('🔔 New notification:', data.notificationId);
      queryClient.invalidateQueries({ queryKey: ['patient-notifications'] });
      queryClient.invalidateQueries({ queryKey: ['patient-dashboard'] });
    };

    // Listen for appointment updates
    const handleAppointmentUpdate = (data: { appointmentId: string; caseId: string }) => {
      console.log('📅 Appointment updated:', data.appointmentId);
      queryClient.invalidateQueries({ queryKey: ['patient-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['patient-appointments'] });
      queryClient.invalidateQueries({ queryKey: ['patient-case-detail', data.caseId] });
    };

    // Listen for payment updates
    const handlePaymentUpdate = (data: { paymentId: string; caseId: string }) => {
      console.log('💳 Payment updated:', data.paymentId);
      queryClient.invalidateQueries({ queryKey: ['patient-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['patient-payments'] });
      queryClient.invalidateQueries({ queryKey: ['patient-case-detail', data.caseId] });
    };

    // Register event listeners
    socket.on('case:updated', handleCaseUpdate);
    socket.on('quote:created', handleQuoteCreated);
    socket.on('message:new', handleNewMessage);
    socket.on('notification:new', handleNewNotification);
    socket.on('appointment:updated', handleAppointmentUpdate);
    socket.on('payment:updated', handlePaymentUpdate);

    // Cleanup: Remove event listeners
    return () => {
      console.log('🧹 Cleaning up real-time dashboard listeners...');
      socket.off('case:updated', handleCaseUpdate);
      socket.off('quote:created', handleQuoteCreated);
      socket.off('message:new', handleNewMessage);
      socket.off('notification:new', handleNewNotification);
      socket.off('appointment:updated', handleAppointmentUpdate);
      socket.off('payment:updated', handlePaymentUpdate);
    };
  }, [socket, isConnected, queryClient]);

  return {
    isConnected,
  };
}
