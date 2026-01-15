export interface EmailOptions {
    to: string | string[];
    subject: string;
    html: string;
    from?: string;
}
/**
 * Send email using Resend
 */
export declare function sendEmail(options: EmailOptions): Promise<void>;
/**
 * Send welcome email to new admin user
 */
export declare function sendAdminWelcomeEmail(email: string, name: string, verificationToken: string, role: string): Promise<void>;
/**
 * Send password reset email
 */
export declare function sendPasswordResetEmail(email: string, resetToken: string): Promise<void>;
//# sourceMappingURL=email.d.ts.map