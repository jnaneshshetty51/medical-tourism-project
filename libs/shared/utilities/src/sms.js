"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSMS = sendSMS;
exports.sendAppointmentReminderSMS = sendAppointmentReminderSMS;
exports.sendCaseStatusUpdateSMS = sendCaseStatusUpdateSMS;
const twilio_1 = __importDefault(require("twilio"));
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;
const client = accountSid && authToken ? (0, twilio_1.default)(accountSid, authToken) : null;
/**
 * Send SMS using Twilio
 */
async function sendSMS(options) {
    const { to, body } = options;
    if (!client) {
        console.log('Mock SMS Sent (Twilio):', { to, body });
        return;
    }
    try {
        await client.messages.create({
            body,
            from: fromNumber,
            to,
        });
    }
    catch (error) {
        console.error('Error sending SMS:', error);
        throw error;
    }
}
/**
 * Send appointment reminder SMS
 */
async function sendAppointmentReminderSMS(phoneNumber, appointmentDate, doctorName, hospitalName) {
    const formattedDate = appointmentDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
    const message = `Reminder: You have an appointment with ${doctorName} at ${hospitalName} on ${formattedDate}. Please arrive 15 minutes early.`;
    await sendSMS({
        to: phoneNumber,
        body: message,
    });
}
/**
 * Send case status update SMS
 */
async function sendCaseStatusUpdateSMS(phoneNumber, caseReference, newStatus) {
    const message = `Your case ${caseReference} status has been updated to ${newStatus}. Check your dashboard for details.`;
    await sendSMS({
        to: phoneNumber,
        body: message,
    });
}
//# sourceMappingURL=sms.js.map