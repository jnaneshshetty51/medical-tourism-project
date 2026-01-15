import jwt from 'jsonwebtoken';
import { Role } from '@medical-tourism-project/shared-constants';

export interface JWTPayload {
    id: string;
    email: string;
    role: Role;
    name?: string;
    emailVerified?: Date | null;
    profileCompleted?: boolean;
    preferredLanguage?: string;
    iat?: number;
    exp?: number;
}

const JWT_SECRET = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || 'development-secret-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '30d'; // 30 days default

/**
 * Generate JWT token
 */
export function generateToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
    // Convert Date objects to ISO strings for JWT compatibility
    const jwtPayload: Record<string, any> = {
        id: payload.id,
        email: payload.email,
        role: payload.role,
    };
    
    if (payload.name) jwtPayload.name = payload.name;
    if (payload.emailVerified) {
        jwtPayload.emailVerified = payload.emailVerified instanceof Date 
            ? payload.emailVerified.toISOString() 
            : payload.emailVerified;
    }
    if (payload.profileCompleted !== undefined) jwtPayload.profileCompleted = payload.profileCompleted;
    if (payload.preferredLanguage) jwtPayload.preferredLanguage = payload.preferredLanguage;
    
    return jwt.sign(jwtPayload, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN as string,
    } as jwt.SignOptions);
}

/**
 * Verify JWT token
 */
export function verifyToken(token: string): JWTPayload {
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
        return decoded;
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            throw new Error('Token expired');
        }
        if (error instanceof jwt.JsonWebTokenError) {
            throw new Error('Invalid token');
        }
        throw error;
    }
}

/**
 * Decode JWT token without verification (for debugging)
 */
export function decodeToken(token: string): JWTPayload | null {
    try {
        return jwt.decode(token) as JWTPayload;
    } catch {
        return null;
    }
}
