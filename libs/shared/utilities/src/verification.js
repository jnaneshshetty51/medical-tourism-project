"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateToken = generateToken;
exports.createVerificationToken = createVerificationToken;
exports.verifyToken = verifyToken;
exports.deleteVerificationToken = deleteVerificationToken;
const crypto_1 = require("crypto");
const prisma_1 = require("./prisma");
/**
 * Generate a secure random token
 */
function generateToken(length = 32) {
    return (0, crypto_1.randomBytes)(length).toString('hex');
}
/**
 * Create a verification token for email verification
 */
async function createVerificationToken(email, type = 'email') {
    const token = generateToken();
    const expires = new Date();
    expires.setHours(expires.getHours() + 24); // 24 hours expiry
    // Delete any existing tokens for this email
    await prisma_1.prisma.verificationToken.deleteMany({
        where: {
            identifier: `${type}:${email}`,
        },
    });
    // Create new token
    await prisma_1.prisma.verificationToken.create({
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
async function verifyToken(email, token, type = 'email') {
    const verificationToken = await prisma_1.prisma.verificationToken.findUnique({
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
        await prisma_1.prisma.verificationToken.delete({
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
async function deleteVerificationToken(email, type = 'email') {
    await prisma_1.prisma.verificationToken.deleteMany({
        where: {
            identifier: `${type}:${email}`,
        },
    });
}
//# sourceMappingURL=verification.js.map