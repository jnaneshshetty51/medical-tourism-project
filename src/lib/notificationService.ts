// Notification Service - Helper functions for creating notifications

import { prisma } from '@/lib/prisma';

interface NotificationData {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  priority?: string;
  category?: string;
  metadata?: any;
}

/**
 * Create a notification for a user
 */
export async function createNotification(data: NotificationData) {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        link: data.link,
        priority: data.priority || 'NORMAL',
        category: data.category,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      },
    });

    // TODO: Send push notification if user has push enabled
    // TODO: Send email if user has email enabled
    // TODO: Send SMS if urgent and SMS enabled

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
}

/**
 * Trigger notifications for case assignment
 */
export async function notifyCaseAssignment(caseId: string, hospitalUserId: string) {
  await createNotification({
    userId: hospitalUserId,
    type: 'CASE',
    title: 'New Case Assigned',
    message: 'A new case has been assigned to your hospital',
    link: `/hospital/cases/${caseId}`,
    priority: 'HIGH',
    category: 'CASE_ASSIGNMENT',
    metadata: { caseId },
  });
}

/**
 * Trigger notifications for quote acceptance
 */
export async function notifyQuoteAccepted(quoteId: string, hospitalUserId: string) {
  await createNotification({
    userId: hospitalUserId,
    type: 'QUOTE',
    title: '✅ Quote Accepted!',
    message: 'Patient has accepted your quote',
    link: `/hospital/quotes`,
    priority: 'HIGH',
    category: 'QUOTE_UPDATE',
    metadata: { quoteId, action: 'accepted' },
  });
}

/**
 * Trigger notifications for quote rejection
 */
export async function notifyQuoteRejected(quoteId: string, hospitalUserId: string, reason?: string) {
  await createNotification({
    userId: hospitalUserId,
    type: 'QUOTE',
    title: '❌ Quote Rejected',
    message: reason || 'Patient has rejected your quote',
    link: `/hospital/quotes`,
    priority: 'NORMAL',
    category: 'QUOTE_UPDATE',
    metadata: { quoteId, action: 'rejected', reason },
  });
}

/**
 * Trigger notifications for payment received
 */
export async function notifyPaymentReceived(
  paymentId: string,
  hospitalUserId: string,
  amount: number,
  currency: string
) {
  await createNotification({
    userId: hospitalUserId,
    type: 'PAYMENT',
    title: '💰 Payment Received',
    message: `Payment of ${currency} ${amount.toLocaleString()} received`,
    link: `/hospital/finance`,
    priority: 'HIGH',
    category: 'PAYMENT',
    metadata: { paymentId, amount, currency },
  });
}

/**
 * Trigger notifications for document upload
 */
export async function notifyDocumentUploaded(
  documentId: string,
  hospitalUserId: string,
  documentName: string,
  caseId: string
) {
  await createNotification({
    userId: hospitalUserId,
    type: 'DOCUMENT',
    title: '📄 New Document Uploaded',
    message: `Patient uploaded: ${documentName}`,
    link: `/hospital/cases/${caseId}`,
    priority: 'NORMAL',
    category: 'DOCUMENT',
    metadata: { documentId, documentName, caseId },
  });
}

/**
 * Trigger notifications for urgent messages
 */
export async function notifyUrgentMessage(
  messageId: string,
  hospitalUserId: string,
  senderName: string,
  caseId: string
) {
  await createNotification({
    userId: hospitalUserId,
    type: 'MESSAGE',
    title: '🚨 Urgent Message',
    message: `${senderName} sent you an urgent message`,
    link: `/hospital/cases/${caseId}`,
    priority: 'URGENT',
    category: 'MESSAGE',
    metadata: { messageId, senderName, caseId },
  });
}

/**
 * Trigger notifications for SLA breach
 */
export async function notifySLABreach(
  caseId: string,
  hospitalUserId: string,
  breachType: string
) {
  await createNotification({
    userId: hospitalUserId,
    type: 'ALERT',
    title: '⚠️ SLA Breach Warning',
    message: `${breachType} SLA has been breached`,
    link: `/hospital/cases/${caseId}`,
    priority: 'URGENT',
    category: 'SLA_BREACH',
    metadata: { caseId, breachType },
  });
}

/**
 * Trigger notifications for quote expiry
 */
export async function notifyQuoteExpiring(
  quoteId: string,
  hospitalUserId: string,
  daysUntilExpiry: number
) {
  await createNotification({
    userId: hospitalUserId,
    type: 'REMINDER',
    title: '⏰ Quote Expiring Soon',
    message: `A quote will expire in ${daysUntilExpiry} day${daysUntilExpiry !== 1 ? 's' : ''}`,
    link: `/hospital/quotes`,
    priority: 'HIGH',
    category: 'QUOTE_UPDATE',
    metadata: { quoteId, daysUntilExpiry },
  });
}

/**
 * Trigger notifications for lead activity
 */
export async function notifyLeadActivity(
  leadId: string,
  hospitalUserId: string,
  activity: string
) {
  await createNotification({
    userId: hospitalUserId,
    type: 'ALERT',
    title: '🎯 Lead Activity',
    message: activity,
    link: `/hospital/leads/${leadId}`,
    priority: 'NORMAL',
    category: 'LEAD_ACTIVITY',
    metadata: { leadId },
  });
}

/**
 * Trigger notifications for task due
 */
export async function notifyTaskDue(
  taskId: string,
  hospitalUserId: string,
  taskTitle: string
) {
  await createNotification({
    userId: hospitalUserId,
    type: 'REMINDER',
    title: '✔️ Task Due',
    message: `Task due: ${taskTitle}`,
    link: `/hospital/tasks`,
    priority: 'HIGH',
    category: 'TASK_DUE',
    metadata: { taskId },
  });
}

/**
 * Trigger graceful notifications for case rejection (hospital declined)
 */
export async function notifyCaseRejectionGracefully(caseId: string, patientUserId: string) {
  await createNotification({
    userId: patientUserId,
    type: 'CASE',
    title: 'Case Review Update',
    message: 'We are currently reviewing your case with additional specialists to ensure the best possible care plan.',
    link: `/patient/cases/${caseId}`,
    priority: 'NORMAL',
    category: 'CASE_UPDATE',
    metadata: { caseId },
  });
}
