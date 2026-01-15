/**
 * Generate a secure random token
 */
export declare function generateToken(length?: number): string;
/**
 * Create a verification token for email verification
 */
export declare function createVerificationToken(email: string, type?: 'email' | 'password-reset'): Promise<string>;
/**
 * Verify a token
 */
export declare function verifyToken(email: string, token: string, type?: 'email' | 'password-reset'): Promise<boolean>;
/**
 * Delete a verification token after use
 */
export declare function deleteVerificationToken(email: string, type?: 'email' | 'password-reset'): Promise<void>;
//# sourceMappingURL=verification.d.ts.map