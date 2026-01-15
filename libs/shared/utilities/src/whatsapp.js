"use strict";
/**
 * WhatsApp Integration Utilities
 * Supports multiple WhatsApp providers (Twilio, WhatsApp Business API, etc.)
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendWhatsApp = sendWhatsApp;
exports.sendAppointmentReminderWhatsApp = sendAppointmentReminderWhatsApp;
exports.sendCaseStatusUpdateWhatsApp = sendCaseStatusUpdateWhatsApp;
exports.sendPaymentReminderWhatsApp = sendPaymentReminderWhatsApp;
/**
 * Send WhatsApp message using Twilio WhatsApp API
 * Twilio supports WhatsApp messaging through their API
 */
async function sendWhatsApp(options) {
    const { to, body, mediaUrl } = options;
    // Check if Twilio WhatsApp is configured
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const whatsappFrom = process.env.TWILIO_WHATSAPP_NUMBER || `whatsapp:${process.env.TWILIO_PHONE_NUMBER}`;
    if (!accountSid || !authToken) {
        console.log('Mock WhatsApp Sent (Twilio):', { to, body });
        return;
    }
    try {
        const twilio = await Promise.resolve().then(() => __importStar(require('twilio')));
        const client = twilio.default(accountSid, authToken);
        // Format phone number for WhatsApp (whatsapp:+1234567890)
        const formattedTo = to.startsWith('whatsapp:') ? to : `whatsapp:${to.replace(/[^0-9]/g, '')}`;
        const formattedFrom = whatsappFrom.startsWith('whatsapp:') ? whatsappFrom : `whatsapp:${whatsappFrom.replace(/[^0-9]/g, '')}`;
        const messageData = {
            body,
            from: formattedFrom,
            to: formattedTo,
        };
        // Add media if provided
        if (mediaUrl) {
            messageData.mediaUrl = [mediaUrl];
        }
        await client.messages.create(messageData);
    }
    catch (error) {
        console.error('Error sending WhatsApp message:', error);
        throw error;
    }
}
/**
 * Send WhatsApp notification for appointment reminders
 */
async function sendAppointmentReminderWhatsApp(phoneNumber, appointmentDate, doctorName, hospitalName, meetingLink) {
    const formattedDate = appointmentDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
    let message = `📅 *Appointment Reminder*\n\n`;
    message += `You have an appointment with *${doctorName}* at *${hospitalName}* on ${formattedDate}.\n\n`;
    message += `Please arrive 15 minutes early.`;
    if (meetingLink) {
        message += `\n\n🔗 Video Call Link: ${meetingLink}`;
    }
    await sendWhatsApp({
        to: phoneNumber,
        body: message,
    });
}
/**
 * Send WhatsApp notification for case status updates
 */
async function sendCaseStatusUpdateWhatsApp(phoneNumber, caseReference, newStatus, caseLink) {
    let message = `📋 *Case Status Update*\n\n`;
    message += `Your case *${caseReference}* status has been updated to *${newStatus}*.\n\n`;
    message += `Check your dashboard for more details.`;
    if (caseLink) {
        message += `\n\n🔗 View Case: ${caseLink}`;
    }
    await sendWhatsApp({
        to: phoneNumber,
        body: message,
    });
}
/**
 * Send WhatsApp notification for payment reminders
 */
async function sendPaymentReminderWhatsApp(phoneNumber, amount, currency, caseReference, paymentLink) {
    let message = `💳 *Payment Reminder*\n\n`;
    message += `You have a pending payment of *${currency} ${amount.toLocaleString()}* for case *${caseReference}*.\n\n`;
    message += `Please complete the payment to proceed with your treatment.`;
    if (paymentLink) {
        message += `\n\n🔗 Pay Now: ${paymentLink}`;
    }
    await sendWhatsApp({
        to: phoneNumber,
        body: message,
    });
}
//# sourceMappingURL=whatsapp.js.map