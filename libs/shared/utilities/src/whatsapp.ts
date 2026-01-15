/**
 * WhatsApp Integration Utilities
 * Supports multiple WhatsApp providers (Twilio, WhatsApp Business API, etc.)
 */

export interface WhatsAppOptions {
    to: string;
    body: string;
    mediaUrl?: string;
}

/**
 * Send WhatsApp message using Twilio WhatsApp API
 * Twilio supports WhatsApp messaging through their API
 */
export async function sendWhatsApp(options: WhatsAppOptions): Promise<void> {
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
        const twilio = await import('twilio');
        const client = twilio.default(accountSid, authToken);

        // Format phone number for WhatsApp (whatsapp:+1234567890)
        const formattedTo = to.startsWith('whatsapp:') ? to : `whatsapp:${to.replace(/[^0-9]/g, '')}`;
        const formattedFrom = whatsappFrom.startsWith('whatsapp:') ? whatsappFrom : `whatsapp:${whatsappFrom.replace(/[^0-9]/g, '')}`;

        const messageData: any = {
            body,
            from: formattedFrom,
            to: formattedTo,
        };

        // Add media if provided
        if (mediaUrl) {
            messageData.mediaUrl = [mediaUrl];
        }

        await client.messages.create(messageData);
    } catch (error) {
        console.error('Error sending WhatsApp message:', error);
        throw error;
    }
}

/**
 * Send WhatsApp notification for appointment reminders
 */
export async function sendAppointmentReminderWhatsApp(
    phoneNumber: string,
    appointmentDate: Date,
    doctorName: string,
    hospitalName: string,
    meetingLink?: string
): Promise<void> {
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
export async function sendCaseStatusUpdateWhatsApp(
    phoneNumber: string,
    caseReference: string,
    newStatus: string,
    caseLink?: string
): Promise<void> {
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
export async function sendPaymentReminderWhatsApp(
    phoneNumber: string,
    amount: number,
    currency: string,
    caseReference: string,
    paymentLink?: string
): Promise<void> {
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
