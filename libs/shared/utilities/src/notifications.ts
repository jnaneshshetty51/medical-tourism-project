import { prisma } from './prisma';
import { sendEmail } from './email';
import { sendSMS } from './sms';
import { sendWhatsApp } from './whatsapp';

export interface NotificationOptions {
    userId: string;
    type: 'EMAIL' | 'SMS' | 'WHATSAPP' | 'IN_APP';
    subject: string;
    message: string;
    link?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH';
    category?: string;
    metadata?: Record<string, any>;
}

/**
 * Notify user via email, SMS, WhatsApp, or in-app notification
 */
export async function notifyUser(options: NotificationOptions): Promise<void> {
    const { userId, type, subject, message } = options;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        console.warn(`User ${userId} not found for notification`);
        return;
    }

    if (type === 'EMAIL' && user.email) {
        await sendEmail({
            to: user.email,
            subject,
            html: message,
        });
    }

    if (type === 'SMS' && user.phone) {
        try {
            // Strip HTML tags from message for SMS (plain text only)
            const plainTextMessage = message.replace(/<[^>]*>/g, '').trim();
            const smsBody = plainTextMessage || subject;
            
            await sendSMS({
                to: user.phone,
                body: smsBody,
            });
        } catch (error) {
            console.error('Error sending SMS notification:', error);
            // Don't throw - notification may still be created
        }
    }

    // Send WhatsApp notification if type is WHATSAPP
    if (type === 'WHATSAPP' && user.phone) {
        try {
            // Strip HTML tags from message for WhatsApp (plain text only)
            const plainTextMessage = message.replace(/<[^>]*>/g, '').trim();
            const whatsappBody = plainTextMessage || subject;
            
            await sendWhatsApp({
                to: user.phone,
                body: whatsappBody,
            });
        } catch (error) {
            console.error('Error sending WhatsApp notification:', error);
            // Don't throw - notification may still be created
        }
    }

    // Create in-app notification
    if (type === 'IN_APP' || options.priority) {
        try {
            await prisma.notification.create({
                data: {
                    userId,
                    type: options.category || 'GENERAL',
                    title: subject,
                    message,
                    link: options.link || null,
                    priority: options.priority || 'MEDIUM',
                    metadata: options.metadata ? JSON.stringify(options.metadata) : null,
                    read: false,
                },
            });
        } catch (error) {
            console.error('Error creating in-app notification:', error);
        }
    }
}

/**
 * Log case history entry
 */
export async function logCaseHistory(
    caseId: string,
    action: string,
    details: string,
    performedBy: string = 'SYSTEM'
): Promise<void> {
    await prisma.caseHistory.create({
        data: {
            caseId,
            action,
            details,
            performedBy,
        },
    });
}

/**
 * Create a notification for a user
 */
export interface NotificationData {
    userId: string;
    type: string;
    title: string;
    message: string;
    link?: string;
    priority?: string;
    category?: string;
    metadata?: any;
}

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

        // Emit real-time event if Socket.io is available
        try {
            const { emitNewNotification } = require('../../../../backend/realtime/events-service');
            emitNewNotification(notification.id, data.userId, {
                type: data.type,
                title: data.title,
                priority: data.priority || 'NORMAL',
            });
        } catch (socketError) {
            // Socket.io service not available, skip real-time event
            // This is expected in some environments, so we don't log as error
        }

        // Send push notification if enabled
        try {
            const { sendPushNotificationToUser } = require('../../../../backend/api/src/services/push-notifications');
            
            // Check user's notification preferences
            const preferences = await prisma.notificationPreference.findUnique({
                where: { userId: data.userId },
            });

            // Check if push is enabled and if this notification type is allowed
            const pushEnabled = preferences?.pushEnabled !== false; // Default to true
            const notificationTypeEnabled = checkNotificationTypeEnabled(data.type, preferences);

            if (pushEnabled && notificationTypeEnabled) {
                // Get badge count
                const badgeCount = await prisma.notification.count({
                    where: {
                        userId: data.userId,
                        read: false,
                    },
                });

                await sendPushNotificationToUser(
                    data.userId,
                    data.title,
                    data.message,
                    {
                        notificationId: notification.id,
                        type: data.type,
                        caseId: data.metadata?.caseId,
                        messageId: data.metadata?.messageId,
                        appointmentId: data.metadata?.appointmentId,
                        link: data.link,
                    },
                    {
                        sound: 'default',
                        badge: badgeCount,
                        priority: data.priority === 'HIGH' || data.priority === 'URGENT' ? 'high' : 'default',
                    }
                );

                // Update notification to mark push as sent
                await prisma.notification.update({
                    where: { id: notification.id },
                    data: { sentViaPush: true },
                });
            }
        } catch (pushError) {
            // Push notification service not available or failed, skip
            // This is expected in some environments, so we don't log as error
            console.warn('Push notification not sent:', pushError);
        }

        // Send email for HIGH or URGENT priority notifications
        if (data.priority === 'HIGH' || data.priority === 'URGENT') {
            try {
                const user = await prisma.user.findUnique({
                    where: { id: data.userId },
                    select: { email: true },
                });

                if (user?.email) {
                    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';

                    await sendEmail({
                        to: user.email,
                        subject: data.title,
                        html: `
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
                        `,
                    });
                }
            } catch (emailError) {
                console.error('Error sending email notification:', emailError);
                // Don't throw - notification was created successfully
            }
        }

        return notification;
    } catch (error) {
        console.error('Error creating notification:', error);
        throw error;
    }
}

/**
 * Check if a notification type is enabled in user preferences
 */
function checkNotificationTypeEnabled(
    notificationType: string,
    preferences: any
): boolean {
    if (!preferences) return true; // Default to enabled if no preferences

    // Map notification types to preference fields
    const typeMapping: Record<string, string> = {
        CASE_ASSIGNMENT: 'caseAssignment',
        MESSAGE: 'urgentMessage',
        APPOINTMENT: 'appointmentReminder',
        QUOTE_ACCEPTED: 'quoteAccepted',
        QUOTE_REJECTED: 'quoteRejected',
        PAYMENT: 'paymentReceived',
        DOCUMENT_REQUEST: 'documentUploaded',
        DOCUMENT_UPLOADED: 'documentUploaded',
        TASK_DUE: 'taskDue',
        SLA_BREACH: 'slaBreach',
    };

    const preferenceField = typeMapping[notificationType];
    if (!preferenceField) return true; // Unknown types default to enabled

    return preferences[preferenceField] !== false;
}

/**
 * Update case status and log history
 */
export async function updateCaseStatus(
    caseId: string,
    status: string,
    performedBy: string
): Promise<void> {
    const oldCase = await prisma.case.findUnique({ where: { id: caseId } });

    if (!oldCase) {
        throw new Error(`Case ${caseId} not found`);
    }

    await prisma.case.update({
        where: { id: caseId },
        data: { status },
    });

    await logCaseHistory(
        caseId,
        'STATUS_CHANGE',
        `Status changed from ${oldCase.status} to ${status}`,
        performedBy
    );

    // Notify patient via in-app notification and email
    if (oldCase.patientId) {
        try {
            await notifyUser({
                userId: oldCase.patientId,
                type: 'IN_APP',
                subject: '📋 Case Status Updated',
                message: `Your case status has been updated from ${oldCase.status} to ${status}.`,
                link: `/patient/cases/${caseId}`,
                priority: 'HIGH',
                category: 'CASE_UPDATE',
                metadata: {
                    caseId,
                    oldStatus: oldCase.status,
                    newStatus: status,
                },
            });

            // Also send email
            await notifyUser({
                userId: oldCase.patientId,
                type: 'EMAIL',
                subject: 'Case Status Update',
                message: `
                    <h2>Case Status Updated</h2>
                    <p>Your case status has been updated from <strong>${oldCase.status}</strong> to <strong>${status}</strong>.</p>
                    <p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/patient/cases/${caseId}">View Case</a></p>
                `,
            });
        } catch (notifError) {
            console.error('Error creating case status notification:', notifError);
        }
    }
}

/**
 * Notify patient gracefully when a case is rejected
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
