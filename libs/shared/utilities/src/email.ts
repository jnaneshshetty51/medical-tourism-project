import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

const sesClient = new SESClient({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    },
});

export interface EmailOptions {
    to: string | string[];
    subject: string;
    html: string;
    from?: string;
}

/**
 * Send email using AWS SES
 */
export async function sendEmail(options: EmailOptions): Promise<void> {
    const { to, subject, html, from } = options;
    const toAddresses = Array.isArray(to) ? to : [to];
    const fromAddress = from || process.env.AWS_SES_FROM_EMAIL || 'onboarding@resend.dev';

    // Check for credentials
    if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
        console.log('AWS Credentials missing. Mock Email Sent:', { to, subject });
        return;
    }

    try {
        const command = new SendEmailCommand({
            Destination: {
                ToAddresses: toAddresses,
            },
            Message: {
                Body: {
                    Html: {
                        Charset: 'UTF-8',
                        Data: html,
                    },
                },
                Subject: {
                    Charset: 'UTF-8',
                    Data: subject,
                },
            },
            Source: fromAddress,
        });

        await sesClient.send(command);
        console.log('Email sent successfully via AWS SES');
    } catch (error) {
        console.error('Error sending email via AWS SES:', error);
        throw error;
    }
}

/**
 * Send welcome email to new admin user
 */
export async function sendAdminWelcomeEmail(
    email: string,
    name: string,
    verificationToken: string,
    role: string
): Promise<void> {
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
export async function sendPasswordResetEmail(
    email: string,
    resetToken: string
): Promise<void> {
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
