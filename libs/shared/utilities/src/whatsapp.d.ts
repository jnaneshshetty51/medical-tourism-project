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
export declare function sendWhatsApp(options: WhatsAppOptions): Promise<void>;
/**
 * Send WhatsApp notification for appointment reminders
 */
export declare function sendAppointmentReminderWhatsApp(phoneNumber: string, appointmentDate: Date, doctorName: string, hospitalName: string, meetingLink?: string): Promise<void>;
/**
 * Send WhatsApp notification for case status updates
 */
export declare function sendCaseStatusUpdateWhatsApp(phoneNumber: string, caseReference: string, newStatus: string, caseLink?: string): Promise<void>;
/**
 * Send WhatsApp notification for payment reminders
 */
export declare function sendPaymentReminderWhatsApp(phoneNumber: string, amount: number, currency: string, caseReference: string, paymentLink?: string): Promise<void>;
//# sourceMappingURL=whatsapp.d.ts.map