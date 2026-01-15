"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAdmin = isAdmin;
exports.isSuperAdmin = isSuperAdmin;
exports.generateSlug = generateSlug;
exports.formatCurrency = formatCurrency;
exports.formatDate = formatDate;
const shared_auth_1 = require("@medical-tourism-project/shared-auth");
/**
 * Check if user has admin privileges (STAFF or SUPER_ADMIN)
 */
function isAdmin(userRole) {
    return (0, shared_auth_1.isAdminRole)(userRole);
}
/**
 * Check if user is a super admin
 */
function isSuperAdmin(userRole) {
    return (0, shared_auth_1.isSuperAdminRole)(userRole);
}
/**
 * Generate a URL-friendly slug from text
 */
function generateSlug(text) {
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
function formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
    }).format(amount);
}
/**
 * Format date
 */
function formatDate(date, format = 'short') {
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
//# sourceMappingURL=admin-utils.js.map