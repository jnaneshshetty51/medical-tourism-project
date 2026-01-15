import { randomBytes } from 'crypto';
import { prisma } from './prisma';

/**
 * Generate a secure random token
 */
export function generateToken(length: number = 32): string {
    return randomBytes(length).toString('hex');
}

/**
 * Create a verification token for email verification
 */
export async function createVerificationToken(
    email: string,
    type: 'email' | 'password-reset' = 'email'
): Promise<string> {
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
export async function verifyToken(
    email: string,
    token: string,
    type: 'email' | 'password-reset' = 'email'
): Promise<boolean> {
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
export async function deleteVerificationToken(
    email: string,
    type: 'email' | 'password-reset' = 'email'
): Promise<void> {
    await prisma.verificationToken.deleteMany({
        where: {
            identifier: `${type}:${email}`,
        },
    });
}
