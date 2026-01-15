import { Request, Response, NextFunction } from 'express';
import { ROLES, Role } from '@medical-tourism-project/shared-constants';
import { hasApiRouteAccess, isAdminRole, verifyToken } from '@medical-tourism-project/shared-auth';

/**
 * Express request with user information
 */
export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: Role;
        name?: string;
    };
}

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
export async function authenticate(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({ error: 'Unauthorized - No token provided' });
            return;
        }

        const token = authHeader.substring(7);

        // Verify JWT token
        const decoded = verifyToken(token);

        // Attach user to request
        req.user = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role,
            name: decoded.name,
        };

        next();
    } catch (error: any) {
        const errorMessage = error.message || 'Unauthorized - Invalid token';
        res.status(401).json({ error: errorMessage });
    }
}

/**
 * Role-based authorization middleware
 * Checks if user has required role for the route
 */
export function requireRole(...allowedRoles: Role[]) {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized - Authentication required' });
            return;
        }

        const userRole = req.user.role;

        if (!allowedRoles.includes(userRole)) {
            res.status(403).json({ error: 'Forbidden - Insufficient permissions' });
            return;
        }

        next();
    };
}

/**
 * Admin-only middleware
 */
export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    if (!req.user) {
        res.status(401).json({ error: 'Unauthorized - Authentication required' });
        return;
    }

    if (!isAdminRole(req.user.role)) {
        res.status(403).json({ error: 'Forbidden - Admin access required' });
        return;
    }

    next();
}

/**
 * Patient-only middleware
 */
export function requirePatient(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    if (!req.user) {
        res.status(401).json({ error: 'Unauthorized - Authentication required' });
        return;
    }

    if (req.user.role !== ROLES.PATIENT) {
        res.status(403).json({ error: 'Forbidden - Patient access required' });
        return;
    }

    next();
}

/**
 * Doctor-only middleware
 */
export function requireDoctor(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    if (!req.user) {
        res.status(401).json({ error: 'Unauthorized - Authentication required' });
        return;
    }

    if (req.user.role !== ROLES.DOCTOR) {
        res.status(403).json({ error: 'Forbidden - Doctor access required' });
        return;
    }

    next();
}

/**
 * Hospital-only middleware
 */
export function requireHospital(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    if (!req.user) {
        res.status(401).json({ error: 'Unauthorized - Authentication required' });
        return;
    }

    if (req.user.role !== ROLES.HOSPITAL) {
        res.status(403).json({ error: 'Forbidden - Hospital access required' });
        return;
    }

    next();
}

/**
 * Route-based access control middleware
 * Checks if user's role has access to the API route
 */
export function requireRouteAccess(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    if (!req.user) {
        res.status(401).json({ error: 'Unauthorized - Authentication required' });
        return;
    }

    const pathname = req.path;
    const userRole = req.user.role;

    if (!hasApiRouteAccess(pathname, userRole)) {
        res.status(403).json({ error: 'Forbidden - Insufficient permissions for this route' });
        return;
    }

    next();
}
