import { Session } from 'next-auth';

/**
 * Check if user has admin privileges (STAFF or SUPER_ADMIN)
 */
export function isAdmin(session: Session | null): boolean {
    if (!session || !session.user) return false;
    return ['STAFF', 'SUPER_ADMIN'].includes(session.user.role);
}

/**
 * Check if user is a super admin
 */
export function isSuperAdmin(session: Session | null): boolean {
    if (!session || !session.user) return false;
    return session.user.role === 'SUPER_ADMIN';
}

/**
 * Get user role from session
 */
export function getUserRole(session: Session | null): string {
    if (!session?.user?.role) return 'PATIENT';
    return session.user.role;
}

/**
 * Generate a URL-friendly slug from text
 */
export function generateSlug(text: string): string {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '') // Remove special characters
        .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
        .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}
