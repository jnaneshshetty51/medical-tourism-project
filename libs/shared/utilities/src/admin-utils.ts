import { Role } from '@medical-tourism-project/shared-constants';
import { isAdminRole, isSuperAdminRole } from '@medical-tourism-project/shared-auth';

/**
 * Check if user has admin privileges (STAFF or SUPER_ADMIN)
 */
export function isAdmin(userRole: Role | null | undefined): boolean {
    return isAdminRole(userRole);
}

/**
 * Check if user is a super admin
 */
export function isSuperAdmin(userRole: Role | null | undefined): boolean {
    return isSuperAdminRole(userRole);
}

/**
 * Generate a URL-friendly slug from text
 */
export function generateSlug(text: string): string {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/**
 * Format currency amount
 */
export function formatCurrency(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
    }).format(amount);
}

/**
 * Format date
 */
export function formatDate(date: Date | string, format: 'short' | 'long' = 'short'): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    if (format === 'long') {
        return dateObj.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }
    
    return dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}
