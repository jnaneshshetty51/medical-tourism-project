import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

const client = accountSid && authToken ? twilio(accountSid, authToken) : null;

export interface SMSOptions {
    to: string;
    body: string;
}

/**
 * Send SMS using Twilio
 */
export async function sendSMS(options: SMSOptions): Promise<void> {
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
    } catch (error) {
        console.error('Error sending SMS:', error);
        throw error;
    }
}

/**
 * Send appointment reminder SMS
 */
export async function sendAppointmentReminderSMS(
    phoneNumber: string,
    appointmentDate: Date,
    doctorName: string,
    hospitalName: string
): Promise<void> {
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
export async function sendCaseStatusUpdateSMS(
    phoneNumber: string,
    caseReference: string,
    newStatus: string
): Promise<void> {
    const message = `Your case ${caseReference} status has been updated to ${newStatus}. Check your dashboard for details.`;

    await sendSMS({
        to: phoneNumber,
        body: message,
    });
}
