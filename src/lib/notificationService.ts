// Notification Service - Helper functions for creating notifications

import { prisma } from '@medical-tourism-project/shared-utilities';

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

    // Send email for HIGH or URGENT priority notifications
    if (data.priority === 'HIGH' || data.priority === 'URGENT') {
      try {
        const user = await prisma.user.findUnique({
          where: { id: data.userId },
          select: { email: true },
        });

        if (user?.email) {
          const { sendEmail } = await import('@/lib/email');
          const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';

          await sendEmail(
            user.email,
            data.title,
            `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <div style="background-color: #4F46E5; color: white; padding: 20px; text-align: center;">
                <h1 style="margin: 0; font-size: 24px;">${data.title}</h1>
              </div>
              <div style="padding: 30px; background-color: #f9fafb;">
                <p style="font-size: 16px; color: #374151; line-height: 1.6;">${data.message}</p>
                ${data.link ? `
                  <div style="text-align: center; margin-top: 30px;">
                    <a href="${baseUrl}${data.link}" 
                       style="background-color: #4F46E5; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
                      View Details
                    </a>
                  </div>
                ` : ''}
              </div>
              <div style="padding: 20px; text-align: center; color: #6b7280; font-size: 12px;">
                <p>This is an automated notification from AstraVeda Global Care</p>
              </div>
            </div>
            `
          );
        }
      } catch (emailError) {
        console.error('Error sending email notification:', emailError);
        // Don't throw - notification was created successfully
      }
    }

    // Send web push notifications to user's subscribed devices
    try {
        const { sendPushNotification } = await import('@/lib/webPush');
        const subscriptions = await prisma.pushSubscription.findMany({
            where: { userId: data.userId },
            select: { endpoint: true, p256dh: true, auth: true, id: true },
        });

        for (const sub of subscriptions) {
            try {
                await sendPushNotification(
                    { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
                    {
                        title: data.title,
                        body: data.message,
                        url: data.link,
                        tag: data.type,
                    }
                );
            } catch (pushError: any) {
                if (pushError.message === 'SUBSCRIPTION_EXPIRED') {
                    // Remove expired subscription
                    await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
                }
            }
        }
    } catch (pushError) {
        // Push notifications are non-critical — don't throw
        console.error('Error sending push notifications:', pushError);
    }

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

/**
 * Trigger notifications when doctor submits medical opinion
 */
export async function notifyDoctorOpinionSubmitted(
  caseId: string,
  patientUserId: string,
  adminUserId: string | null,
  doctorName: string
) {
  // Notify patient
  await createNotification({
    userId: patientUserId,
    type: 'MEDICAL_OPINION',
    title: 'Medical Opinion Received',
    message: `Dr. ${doctorName} has submitted a medical opinion for your case`,
    link: `/patient/cases/${caseId}`,
    priority: 'HIGH',
    category: 'MEDICAL_OPINION',
    metadata: { caseId, doctorName },
  });

  // Notify assigned admin if exists
  if (adminUserId) {
    await createNotification({
      userId: adminUserId,
      type: 'MEDICAL_OPINION',
      title: 'Doctor Opinion Pending Review',
      message: `Dr. ${doctorName} submitted a medical opinion for moderation`,
      link: `/admin/cases/${caseId}`,
      priority: 'HIGH',
      category: 'MEDICAL_OPINION',
      metadata: { caseId, doctorName },
    });
  }
}

/**
 * Trigger notifications when admin approves/rejects a quote
 */
export async function notifyAdminQuoteAction(
  quoteId: string,
  hospitalUserId: string,
  action: 'APPROVED' | 'REJECTED',
  reason?: string
) {
  const emoji = action === 'APPROVED' ? '✅' : '❌';
  const title = `Quote ${action === 'APPROVED' ? 'Approved' : 'Rejected'}`;
  const message = action === 'APPROVED'
    ? 'Admin has approved your quote. It is now visible to the patient.'
    : `Admin rejected your quote.${reason ? ` Reason: ${reason}` : ''}`;

  await createNotification({
    userId: hospitalUserId,
    type: 'QUOTE',
    title: `${emoji} ${title}`,
    message,
    link: `/hospital/quotes`,
    priority: 'HIGH',
    category: 'QUOTE_UPDATE',
    metadata: { quoteId, action, reason },
  });
}

/**
 * Trigger notifications when admin sends a message
 */
export async function notifyAdminMessage(
  caseId: string,
  recipientUserId: string,
  recipientRole: 'PATIENT' | 'HOSPITAL',
  messagePreview: string
) {
  const link = recipientRole === 'PATIENT'
    ? `/patient/cases/${caseId}`
    : `/hospital/cases/${caseId}`;

  await createNotification({
    userId: recipientUserId,
    type: 'MESSAGE',
    title: 'New Message from Admin',
    message: messagePreview.substring(0, 200),
    link,
    priority: 'HIGH',
    category: 'MESSAGE',
  });
}

/**
 * Trigger notifications when admin requests a revision from a doctor
 */
export async function notifyDoctorRevisionRequested(
  caseId: string,
  hospitalId: string,
  reason: string
) {
  // Find all doctors assigned to this case from this hospital
  const assignments = await prisma.caseAssignment.findMany({
    where: {
      caseId,
      doctor: {
        hospitalId,
      },
    },
    select: {
      doctorId: true,
      doctor: {
        select: {
          userId: true,
          name: true,
        },
      },
    },
  });

  for (const assignment of assignments) {
    if (assignment.doctor.userId) {
      await createNotification({
        userId: assignment.doctor.userId,
        type: 'MEDICAL_OPINION',
        title: 'Revision Requested',
        message: `Admin requested a revision for your medical opinion: ${reason}`,
        link: `/doctor/cases/${caseId}`,
        priority: 'HIGH',
        category: 'CASE_UPDATE',
        metadata: { caseId, reason },
      });
    }
  }
}

