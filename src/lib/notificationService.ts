import prisma from '@/lib/prisma';
import { sendEmail } from './email';
import { sendSMS } from './sms';

export interface CreateNotificationOptions {
    userId: string;
    type: 'MESSAGE' | 'APPOINTMENT' | 'QUOTE' | 'PAYMENT' | 'DOCUMENT' | 'CASE' | 'SYSTEM';
    title: string;
    message: string;
    link?: string;
    metadata?: any;
    sendEmail?: boolean;
    sendSMS?: boolean;
}

/**
 * Create a notification and optionally send email/SMS based on user preferences
 */
export async function createNotification(options: CreateNotificationOptions) {
    try {
        // Get user preferences
        const user = await prisma.user.findUnique({
            where: { id: options.userId },
            select: {
                notificationPreferences: true,
                email: true,
                phone: true,
            },
        });

        const defaultPreferences = {
            email: true,
            sms: false,
            inApp: true,
            messageNotifications: true,
            appointmentNotifications: true,
            quoteNotifications: true,
            paymentNotifications: true,
            documentNotifications: true,
            caseNotifications: true,
        };

        let preferences = defaultPreferences;
        if (user?.notificationPreferences) {
            try {
                preferences = JSON.parse(user.notificationPreferences);
            } catch {
                preferences = defaultPreferences;
            }
        }

        // Check if user wants this type of notification
        const shouldNotify = checkNotificationTypePreference(options.type, preferences);

        // Create in-app notification
        if (preferences.inApp && shouldNotify) {
            const notification = await prisma.notification.create({
                data: {
                    userId: options.userId,
                    type: options.type,
                    title: options.title,
                    message: options.message,
                    link: options.link || null,
                    metadata: options.metadata ? JSON.stringify(options.metadata) : null,
                    read: false,
                },
            });
        }

        // Send email notification if enabled
        if (preferences.email && shouldNotify && (options.sendEmail !== false) && user?.email) {
            try {
                // Enhanced email template for case assignments
                const emailHtml = options.type === 'CASE' && options.metadata?.caseId
                    ? `
                        <!DOCTYPE html>
                        <html>
                        <head>
                            <meta charset="utf-8">
                            <style>
                                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                                .header { background: linear-gradient(135deg, #0284C7, #0EA5E9); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                                .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                                .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                                .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #0284C7; }
                                .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                            </style>
                        </head>
                        <body>
                            <div class="container">
                                <div class="header">
                                    <h1>${options.title}</h1>
                                </div>
                                <div class="content">
                                    <p>${options.message}</p>
                                    ${options.metadata?.treatmentType ? `<div class="info-box"><p><strong>Treatment:</strong> ${options.metadata.treatmentType}</p></div>` : ''}
                                    ${options.metadata?.dueDate ? `<div class="info-box"><p><strong>Due Date:</strong> ${new Date(options.metadata.dueDate).toLocaleDateString()}</p></div>` : ''}
                                    ${options.link ? `<p style="text-align: center;"><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}${options.link}" class="button">View Case Details</a></p>` : ''}
                                    <p>Best regards,<br>The AstraVeda Team</p>
                                </div>
                                <div class="footer">
                                    <p>This is an automated notification. Please do not reply directly to this message.</p>
                                </div>
                            </div>
                        </body>
                        </html>
                    `
                    : `
                        <h2>${options.title}</h2>
                        <p>${options.message}</p>
                        ${options.link ? `<p><a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}${options.link}">View Details</a></p>` : ''}
                        <p>— AstraVeda Care Team</p>
                    `;
                
                await sendEmail(
                    user.email,
                    options.title,
                    emailHtml
                );
            } catch (error) {
                console.error('Error sending notification email:', error);
            }
        }

        // Send SMS notification if enabled
        if (preferences.sms && shouldNotify && (options.sendSMS !== false) && user?.phone) {
            try {
                const smsMessage = `${options.title}: ${options.message}`;
                await sendSMS(user.phone, smsMessage);
            } catch (error) {
                console.error('Error sending notification SMS:', error);
            }
        }

        return { success: true };
    } catch (error) {
        console.error('Error creating notification:', error);
        throw error;
    }
}

function checkNotificationTypePreference(
    type: CreateNotificationOptions['type'],
    preferences: any
): boolean {
    switch (type) {
        case 'MESSAGE':
            return preferences.messageNotifications !== false;
        case 'APPOINTMENT':
            return preferences.appointmentNotifications !== false;
        case 'QUOTE':
            return preferences.quoteNotifications !== false;
        case 'PAYMENT':
            return preferences.paymentNotifications !== false;
        case 'DOCUMENT':
            return preferences.documentNotifications !== false;
        case 'CASE':
            return preferences.caseNotifications !== false;
        default:
            return true;
    }
}

