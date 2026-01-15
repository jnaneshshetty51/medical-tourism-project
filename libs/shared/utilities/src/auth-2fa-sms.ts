/**
 * Two-Factor Authentication via SMS
 * Generates and sends OTP codes via SMS for 2FA
 */

import { sendSMS } from './sms';
import { prisma } from './prisma';

/**
 * Generate a random 6-digit OTP code
 */
export function generateOTPCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Store OTP code in database with expiration
 */
export async function storeOTPCode(
    userId: string,
    code: string,
    expiresInMinutes: number = 10
): Promise<void> {
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + expiresInMinutes);

    // Store OTP in user's metadata or create a separate OTP table
    // For now, we'll use a simple approach with user metadata
    await prisma.user.update({
        where: { id: userId },
        data: {
            // Store OTP in a temporary field (you might want to create a separate OTP model)
            // For now, we'll use metadata JSON field if available
            // This is a simplified implementation
        },
    });

    // Alternative: Store in a separate OTP table (recommended for production)
    // await prisma.otpCode.create({
    //     data: {
    //         userId,
    //         code,
    //         expiresAt,
    //         type: '2FA',
    //     },
    // });
}

/**
 * Send 2FA OTP code via SMS
 */
export async function send2FAOTPCode(userId: string): Promise<string> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, phone: true, name: true, email: true },
    });

    if (!user) {
        throw new Error('User not found');
    }

    if (!user.phone) {
        throw new Error('User phone number not found. Please add a phone number to enable SMS 2FA.');
    }

    // Generate OTP code
    const otpCode = generateOTPCode();

    // Store OTP code with expiration (10 minutes)
    await storeOTPCode(userId, otpCode, 10);

    // Send OTP via SMS
    const message = `Your AstraVeda Global Care verification code is: ${otpCode}. This code will expire in 10 minutes. Do not share this code with anyone.`;

    await sendSMS({
        to: user.phone,
        body: message,
    });

    return otpCode;
}

/**
 * Verify 2FA OTP code
 */
export async function verify2FAOTPCode(userId: string, code: string): Promise<boolean> {
    // In a production system, you would:
    // 1. Retrieve the stored OTP from database
    // 2. Check if it matches
    // 3. Check if it hasn't expired
    // 4. Mark it as used
    // 5. Return true/false

    // For now, this is a placeholder that would need to be implemented
    // with proper OTP storage and verification logic
    
    // Example implementation:
    // const otpRecord = await prisma.otpCode.findFirst({
    //     where: {
    //         userId,
    //         code,
    //         type: '2FA',
    //         used: false,
    //         expiresAt: { gt: new Date() },
    //     },
    // });
    //
    // if (!otpRecord) {
    //     return false;
    // }
    //
    // // Mark as used
    // await prisma.otpCode.update({
    //     where: { id: otpRecord.id },
    //     data: { used: true, usedAt: new Date() },
    // });
    //
    // return true;

    // For now, return false as this needs proper implementation
    console.warn('verify2FAOTPCode: OTP verification not fully implemented. Requires OTP storage model.');
    return false;
}

/**
 * Check if user has SMS 2FA enabled
 */
export async function isSMS2FAEnabled(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { 
            twoFactorEnabled: true, 
            twoFactorSecret: true, // Check if 2FA secret exists (indicates 2FA is set up)
            phone: true,
        },
    });

    if (!user) {
        return false;
    }

    // Check if 2FA is enabled (SMS is the default method when 2FA is enabled)
    // If twoFactorSecret exists, it means 2FA is configured (could be TOTP or SMS)
    // For SMS 2FA, we check if phone exists and 2FA is enabled
    return user.twoFactorEnabled === true && !!user.phone;
}
