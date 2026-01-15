export interface SMSOptions {
    to: string;
    body: string;
}
/**
 * Send SMS using Twilio
 */
export declare function sendSMS(options: SMSOptions): Promise<void>;
/**
 * Send appointment reminder SMS
 */
export declare function sendAppointmentReminderSMS(phoneNumber: string, appointmentDate: Date, doctorName: string, hospitalName: string): Promise<void>;
/**
 * Send case status update SMS
 */
export declare function sendCaseStatusUpdateSMS(phoneNumber: string, caseReference: string, newStatus: string): Promise<void>;
//# sourceMappingURL=sms.d.ts.map