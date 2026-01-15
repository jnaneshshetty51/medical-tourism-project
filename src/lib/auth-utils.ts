import { randomBytes } from 'crypto';
import { prisma } from '@medical-tourism-project/shared-utilities';
import { sendEmail } from '@/lib/email';

/**
 * Generate a secure random token
 */
export function generateToken(length: number = 32): string {
    return randomBytes(length).toString('hex');
}

/**
 * Create a verification token for email verification
 */
export async function createVerificationToken(email: string, type: 'email' | 'password-reset' = 'email') {
    const token = generateToken();
    const expires = new Date();
    expires.setHours(expires.getHours() + 24); // 24 hours expiry

    // Delete any existing tokens for this email
    await prisma.verificationToken.deleteMany({
        where: {
            identifier: `${type}:${email}`,
        },
    });

    // Create new token
    await prisma.verificationToken.create({
        data: {
            identifier: `${type}:${email}`,
            token,
            expires,
        },
    });

    return token;
}

/**
 * Verify a token
 */
export async function verifyToken(email: string, token: string, type: 'email' | 'password-reset' = 'email') {
    const verificationToken = await prisma.verificationToken.findUnique({
        where: {
            identifier_token: {
                identifier: `${type}:${email}`,
                token,
            },
        },
    });

    if (!verificationToken) {
        return false;
    }

    if (verificationToken.expires < new Date()) {
        // Token expired, delete it
        await prisma.verificationToken.delete({
            where: {
                identifier_token: {
                    identifier: `${type}:${email}`,
                    token,
                },
            },
        });
        return false;
    }

    return true;
}

/**
 * Delete a verification token after use
 */
export async function deleteVerificationToken(email: string, type: 'email' | 'password-reset' = 'email') {
    await prisma.verificationToken.deleteMany({
        where: {
            identifier: `${type}:${email}`,
        },
    });
}

/**
 * Send email verification email
 */
export async function sendVerificationEmail(email: string, name: string | null, token: string) {
    const verificationUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/verify-email?token=${token}&email=${encodeURIComponent(email)}`;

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
                .code { background: #e5e7eb; padding: 10px; border-radius: 4px; font-family: monospace; word-break: break-all; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Verify Your Email Address</h1>
                </div>
                <div class="content">
                    <p>Hi ${name || 'there'},</p>
                    <p>Thank you for signing up with AstraVeda Global Care! Please verify your email address to complete your registration.</p>
                    <p style="text-align: center;">
                        <a href="${verificationUrl}" class="button">Verify Email Address</a>
                    </p>
                    <p>Or copy and paste this link into your browser:</p>
                    <div class="code">${verificationUrl}</div>
                    <p>This link will expire in 24 hours.</p>
                    <p>If you didn't create an account with AstraVeda Global Care, you can safely ignore this email.</p>
                    <p>Best regards,<br>The AstraVeda Global Care Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated email. Please do not reply directly to this message.</p>
                </div>
            </div>
        </body>
        </html>
    `;

    await sendEmail(email, 'Verify Your Email Address - AstraVeda Global Care', html);
}

/**
 * Send hospital welcome email with verification link
 */
export async function sendHospitalWelcomeEmail(
    email: string,
    name: string | null,
    hospitalName: string,
    token: string
) {
    const verificationUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/verify-email?token=${token}&email=${encodeURIComponent(email)}`;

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
                .code { background: #e5e7eb; padding: 10px; border-radius: 4px; font-family: monospace; word-break: break-all; }
                .info-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #0284C7; }
                .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Welcome to AstraVeda Global Care Hospital Portal</h1>
                </div>
                <div class="content">
                    <p>Dear ${name || 'Hospital Partner'},</p>
                    <p>Thank you for registering with AstraVeda Global Care! We're excited to have <strong>${hospitalName}</strong> as part of our medical tourism network.</p>
                    
                    <div class="info-box">
                        <p><strong>Next Steps:</strong></p>
                        <ol style="margin: 10px 0; padding-left: 20px;">
                            <li>Verify your email address using the link below</li>
                            <li>Wait for admin approval (you'll receive an email once approved)</li>
                            <li>Log in to access the hospital portal</li>
                        </ol>
                    </div>

                    <p><strong>Please verify your email address to complete your registration:</strong></p>
                    <p style="text-align: center;">
                        <a href="${verificationUrl}" class="button">Verify Email Address</a>
                    </p>
                    <p>Or copy and paste this link into your browser:</p>
                    <div class="code">${verificationUrl}</div>
                    
                    <div class="warning">
                        <strong>Important:</strong> This verification link will expire in 24 hours. After verification, your registration will be reviewed by our admin team. You'll receive an email notification once your account is approved.
                    </div>

                    <p>Once your account is approved, you'll be able to:</p>
                    <ul style="margin: 10px 0; padding-left: 20px;">
                        <li>View and manage assigned cases</li>
                        <li>Submit treatment quotes</li>
                        <li>Communicate with patients and staff</li>
                        <li>Upload and manage documents</li>
                        <li>Track your hospital's analytics</li>
                    </ul>

                    <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
                    <p>Best regards,<br>The AstraVeda Global Care Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated email. Please do not reply directly to this message.</p>
                </div>
            </div>
        </body>
        </html>
    `;

    await sendEmail(email, 'Welcome to AstraVeda Global Care Hospital Portal - Verify Your Email', html);
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(email: string, name: string | null, token: string) {
    const resetUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;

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
                .code { background: #e5e7eb; padding: 10px; border-radius: 4px; font-family: monospace; word-break: break-all; }
                .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Reset Your Password</h1>
                </div>
                <div class="content">
                    <p>Hi ${name || 'there'},</p>
                    <p>We received a request to reset your password for your AstraVeda Global Care account.</p>
                    <p style="text-align: center;">
                        <a href="${resetUrl}" class="button">Reset Password</a>
                    </p>
                    <p>Or copy and paste this link into your browser:</p>
                    <div class="code">${resetUrl}</div>
                    <div class="warning">
                        <strong>Security Notice:</strong> This link will expire in 24 hours. If you didn't request a password reset, please ignore this email or contact support if you have concerns.
                    </div>
                    <p>Best regards,<br>The AstraVeda Global Care Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated email. Please do not reply directly to this message.</p>
                </div>
            </div>
        </body>
        </html>
    `;

    await sendEmail(email, 'Reset Your Password - AstraVeda Global Care', html);
}

/**
 * Send admin/staff welcome email with verification link
 */
export async function sendAdminWelcomeEmail(
    email: string,
    name: string | null,
    token: string,
    role: 'SUPER_ADMIN' | 'STAFF'
) {
    const verificationUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/verify-email?token=${token}&email=${encodeURIComponent(email)}`;

    const roleLabel = role === 'SUPER_ADMIN' ? 'Super Administrator' : 'Staff Member';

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
                .code { background: #e5e7eb; padding: 10px; border-radius: 4px; font-family: monospace; word-break: break-all; }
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

    await sendEmail(email, `Welcome to AstraVeda Admin Team - ${roleLabel}`, html);
}

/**
 * Generate TOTP secret for 2FA
 */
export function generateTOTPSecret(): string {
    const { authenticator } = require('otplib');
    return authenticator.generateSecret();
}

/**
 * Generate QR code URL for TOTP setup
 */
export async function generateTOTPQRCode(secret: string, accountName: string, serviceName: string): Promise<string> {
    const { authenticator } = require('otplib');
    const QRCode = require('qrcode');

    const otpAuthUrl = authenticator.keyuri(accountName, serviceName, secret);

    try {
        const qrCodeDataUrl = await QRCode.toDataURL(otpAuthUrl);
        return qrCodeDataUrl;
    } catch (error) {
        console.error('Error generating QR code:', error);
        throw new Error('Failed to generate QR code');
    }
}

/**
 * Verify TOTP code
 */
export function verifyTOTPCode(token: string, secret: string): boolean {
    const { authenticator } = require('otplib');
    return authenticator.check(token, secret);
}

