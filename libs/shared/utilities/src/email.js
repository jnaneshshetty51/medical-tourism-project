"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = sendEmail;
exports.sendAdminWelcomeEmail = sendAdminWelcomeEmail;
exports.sendPasswordResetEmail = sendPasswordResetEmail;
const resend_1 = require("resend");
const resend = new resend_1.Resend(process.env.RESEND_API_KEY || 're_123456789');
/**
 * Send email using Resend
 */
async function sendEmail(options) {
    const { to, subject, html, from } = options;
    if (!process.env.RESEND_API_KEY) {
        console.log('Mock Email Sent (Resend):', { to, subject });
        return;
    }
    try {
        await resend.emails.send({
            from: from || 'AstraVeda Global Care <onboarding@resend.dev>',
            to: Array.isArray(to) ? to : [to],
            subject,
            html,
        });
    }
    catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
}
/**
 * Send welcome email to new admin user
 */
async function sendAdminWelcomeEmail(email, name, verificationToken, role) {
    const verificationUrl = `${process.env.NEXTAUTH_URL || process.env.APP_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}&email=${encodeURIComponent(email)}`;
    const roleLabel = role === 'SUPER_ADMIN' ? 'Super Administrator' : role === 'STAFF' ? 'Staff Member' : role;
    const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #0284C7, #0EA5E9); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                .button { display: inline-block; padding: 12px 24px; background: #0284C7; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
                .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                .code { background: #e5e7eb; padding: 10px; border-radius: 4px; font-family: monospace; word-break: break-all; font-size: 12px; }
                .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #0284C7; }
                .badge { display: inline-block; padding: 4px 12px; background: #0EA5E9; color: white; border-radius: 12px; font-size: 12px; font-weight: bold; margin-bottom: 10px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Welcome to AstraVeda Admin Team</h1>
                </div>
                <div class="content">
                    <span class="badge">${roleLabel.toUpperCase()}</span>
                    <p>Dear ${name || 'Team Member'},</p>
                    <p>You have been added to the AstraVeda Global Care administrative team as a <strong>${roleLabel}</strong>.</p>
                    
                    <div class="info-box">
                        <p><strong>Next Steps:</strong></p>
                        <ol style="margin: 10px 0; padding-left: 20px;">
                            <li>Verify your email address using the link below</li>
                            <li>Log in to the admin portal</li>
                            <li>Complete your profile setup</li>
                        </ol>
                    </div>

                    <p><strong>Please verify your email address to activate your account:</strong></p>
                    <p style="text-align: center;">
                        <a href="${verificationUrl}" class="button">Verify Email Address</a>
                    </p>
                    <p>Or copy and paste this link into your browser:</p>
                    <div class="code">${verificationUrl}</div>
                    <p style="font-size: 14px; color: #6b7280;">This verification link will expire in 24 hours.</p>

                    <p><strong>As a ${roleLabel}, you'll be able to:</strong></p>
                    <ul style="margin: 10px 0; padding-left: 20px;">
                        ${role === 'SUPER_ADMIN' ? `
                            <li>Manage all platform operations</li>
                            <li>Create and manage staff accounts</li>
                            <li>Access system settings and configurations</li>
                            <li>View comprehensive analytics and reports</li>
                        ` : `
                            <li>Manage patient cases</li>
                            <li>Coordinate with hospitals and doctors</li>
                            <li>Process quotes and payments</li>
                            <li>Handle customer support</li>
                        `}
                    </ul>

                    <p>If you have any questions or need assistance, please contact the system administrator.</p>
                    <p>Best regards,<br>The AstraVeda Global Care Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated email. Please do not reply directly to this message.</p>
                </div>
            </div>
        </body>
        </html>
    `;
    await sendEmail({
        to: email,
        subject: `Welcome to AstraVeda Admin Team - ${roleLabel}`,
        html,
    });
}
/**
 * Send password reset email
 */
async function sendPasswordResetEmail(email, resetToken) {
    const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
    const html = `
        <h1>Password Reset Request</h1>
        <p>You requested to reset your password. Click the link below to reset it:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
    `;
    await sendEmail({
        to: email,
        subject: 'Reset Your Password - AstraVeda Global Care',
        html,
    });
}
//# sourceMappingURL=email.js.map