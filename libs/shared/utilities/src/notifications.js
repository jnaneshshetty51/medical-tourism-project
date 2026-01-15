"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notifyUser = notifyUser;
exports.logCaseHistory = logCaseHistory;
exports.createNotification = createNotification;
exports.updateCaseStatus = updateCaseStatus;
exports.notifyCaseRejectionGracefully = notifyCaseRejectionGracefully;
const prisma_1 = require("./prisma");
const email_1 = require("./email");
const sms_1 = require("./sms");
const whatsapp_1 = require("./whatsapp");
/**
 * Notify user via email, SMS, WhatsApp, or in-app notification
 */
async function notifyUser(options) {
    const { userId, type, subject, message } = options;
    const user = await prisma_1.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        console.warn(`User ${userId} not found for notification`);
        return;
    }
    if (type === 'EMAIL' && user.email) {
        await (0, email_1.sendEmail)({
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
            await (0, sms_1.sendSMS)({
                to: user.phone,
                body: smsBody,
            });
        }
        catch (error) {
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
            await (0, whatsapp_1.sendWhatsApp)({
                to: user.phone,
                body: whatsappBody,
            });
        }
        catch (error) {
            console.error('Error sending WhatsApp notification:', error);
            // Don't throw - notification may still be created
        }
    }
    // Create in-app notification
    if (type === 'IN_APP' || options.priority) {
        try {
            await prisma_1.prisma.notification.create({
                data: {
                    userId,
                    type: options.category || 'GENERAL',
                    title: subject,
                    message,
                    link: options.link || null,
                    priority: options.priority || 'MEDIUM',
                    metadata: options.metadata || {},
                    read: false,
                },
            });
        }
        catch (error) {
            console.error('Error creating in-app notification:', error);
        }
    }
}
/**
 * Log case history entry
 */
async function logCaseHistory(caseId, action, details, performedBy = 'SYSTEM') {
    await prisma_1.prisma.caseHistory.create({
        data: {
            caseId,
            action,
            details,
            performedBy,
        },
    });
}
async function createNotification(data) {
    try {
        const notification = await prisma_1.prisma.notification.create({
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
                const user = await prisma_1.prisma.user.findUnique({
                    where: { id: data.userId },
                    select: { email: true },
                });
                if (user?.email) {
                    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
                    await (0, email_1.sendEmail)({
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
            }
            catch (emailError) {
                console.error('Error sending email notification:', emailError);
                // Don't throw - notification was created successfully
            }
        }
        return notification;
    }
    catch (error) {
        console.error('Error creating notification:', error);
        throw error;
    }
}
/**
 * Update case status and log history
 */
async function updateCaseStatus(caseId, status, performedBy) {
    const oldCase = await prisma_1.prisma.case.findUnique({ where: { id: caseId } });
    if (!oldCase) {
        throw new Error(`Case ${caseId} not found`);
    }
    await prisma_1.prisma.case.update({
        where: { id: caseId },
        data: { status },
    });
    await logCaseHistory(caseId, 'STATUS_CHANGE', `Status changed from ${oldCase.status} to ${status}`, performedBy);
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
        }
        catch (notifError) {
            console.error('Error creating case status notification:', notifError);
        }
    }
}
/**
 * Notify patient gracefully when a case is rejected
 */
async function notifyCaseRejectionGracefully(caseId, patientUserId) {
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
//# sourceMappingURL=notifications.js.map