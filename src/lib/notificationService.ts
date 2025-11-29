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
                await sendEmail(
                    user.email,
                    options.title,
                    `
                        <h2>${options.title}</h2>
                        <p>${options.message}</p>
                        ${options.link ? `<p><a href="${options.link}">View Details</a></p>` : ''}
                        <p>— AstraVeda Care Team</p>
                    `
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

