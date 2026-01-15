/**
 * Two-Factor Authentication via SMS
 * Generates and sends OTP codes via SMS for 2FA
 */
/**
 * Generate a random 6-digit OTP code
 */
export declare function generateOTPCode(): string;
/**
 * Store OTP code in database with expiration
 */
export declare function storeOTPCode(userId: string, code: string, expiresInMinutes?: number): Promise<void>;
/**
 * Send 2FA OTP code via SMS
 */
export declare function send2FAOTPCode(userId: string): Promise<string>;
/**
 * Verify 2FA OTP code
 */
export declare function verify2FAOTPCode(userId: string, code: string): Promise<boolean>;
/**
 * Check if user has SMS 2FA enabled
 */
export declare function isSMS2FAEnabled(userId: string): Promise<boolean>;
//# sourceMappingURL=auth-2fa-sms.d.ts.map