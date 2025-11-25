import { randomBytes } from 'crypto';
import prisma from '@/lib/prisma';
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
                    <p>Thank you for signing up with AstraVeda! Please verify your email address to complete your registration.</p>
                    <p style="text-align: center;">
                        <a href="${verificationUrl}" class="button">Verify Email Address</a>
                    </p>
                    <p>Or copy and paste this link into your browser:</p>
                    <div class="code">${verificationUrl}</div>
                    <p>This link will expire in 24 hours.</p>
                    <p>If you didn't create an account with AstraVeda, you can safely ignore this email.</p>
                    <p>Best regards,<br>The AstraVeda Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated email. Please do not reply directly to this message.</p>
                </div>
            </div>
        </body>
        </html>
    `;

    await sendEmail(email, 'Verify Your Email Address - AstraVeda', html);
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
                    <p>We received a request to reset your password for your AstraVeda account.</p>
                    <p style="text-align: center;">
                        <a href="${resetUrl}" class="button">Reset Password</a>
                    </p>
                    <p>Or copy and paste this link into your browser:</p>
                    <div class="code">${resetUrl}</div>
                    <div class="warning">
                        <strong>Security Notice:</strong> This link will expire in 24 hours. If you didn't request a password reset, please ignore this email or contact support if you have concerns.
                    </div>
                    <p>Best regards,<br>The AstraVeda Team</p>
                </div>
                <div class="footer">
                    <p>This is an automated email. Please do not reply directly to this message.</p>
                </div>
            </div>
        </body>
        </html>
    `;

    await sendEmail(email, 'Reset Your Password - AstraVeda', html);
}

/**
 * Generate TOTP secret for 2FA
 */
export function generateTOTPSecret(): string {
    // In production, use a proper TOTP library like 'otplib'
    // For now, generate a random base32 string
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let secret = '';
    for (let i = 0; i < 32; i++) {
        secret += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return secret;
}

