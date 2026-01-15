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
export declare function notifyUser(options: NotificationOptions): Promise<void>;
/**
 * Log case history entry
 */
export declare function logCaseHistory(caseId: string, action: string, details: string, performedBy?: string): Promise<void>;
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
export declare function createNotification(data: NotificationData): Promise<{
    id: string;
    userId: string;
    type: string;
    message: string;
    createdAt: Date;
    title: string;
    link: string | null;
    metadata: string | null;
    read: boolean;
    priority: string;
    category: string | null;
    sentViaEmail: boolean;
    sentViaPush: boolean;
    sentViaSMS: boolean;
    clickedAt: Date | null;
    dismissedAt: Date | null;
    expiresAt: Date | null;
}>;
/**
 * Update case status and log history
 */
export declare function updateCaseStatus(caseId: string, status: string, performedBy: string): Promise<void>;
/**
 * Notify patient gracefully when a case is rejected
 */
export declare function notifyCaseRejectionGracefully(caseId: string, patientUserId: string): Promise<void>;
//# sourceMappingURL=notifications.d.ts.map