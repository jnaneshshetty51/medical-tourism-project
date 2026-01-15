import { Role } from '@medical-tourism-project/shared-constants';
/**
 * Check if user has admin privileges (STAFF or SUPER_ADMIN)
 */
export declare function isAdmin(userRole: Role | null | undefined): boolean;
/**
 * Check if user is a super admin
 */
export declare function isSuperAdmin(userRole: Role | null | undefined): boolean;
/**
 * Generate a URL-friendly slug from text
 */
export declare function generateSlug(text: string): string;
/**
 * Format currency amount
 */
export declare function formatCurrency(amount: number, currency?: string): string;
/**
 * Format date
 */
export declare function formatDate(date: Date | string, format?: 'short' | 'long'): string;
//# sourceMappingURL=admin-utils.d.ts.map