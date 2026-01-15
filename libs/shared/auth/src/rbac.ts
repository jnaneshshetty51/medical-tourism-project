import { ROLES, Role } from '@medical-tourism-project/shared-constants';

/**
 * Route access matrix - defines which roles can access which routes
 */
const ROUTE_ACCESS_MATRIX: Record<string, Role[]> = {
    // Admin routes
    '/admin': [ROLES.SUPER_ADMIN, ROLES.STAFF],
    '/admin/dashboard': [ROLES.SUPER_ADMIN, ROLES.STAFF],
    '/admin/cases': [ROLES.SUPER_ADMIN, ROLES.STAFF],
    '/admin/patients': [ROLES.SUPER_ADMIN, ROLES.STAFF],
    '/admin/hospitals': [ROLES.SUPER_ADMIN, ROLES.STAFF],
    '/admin/finance': [ROLES.SUPER_ADMIN, ROLES.STAFF],
    '/admin/doctors': [ROLES.SUPER_ADMIN, ROLES.STAFF],
    '/admin/leads': [ROLES.SUPER_ADMIN, ROLES.STAFF],
    '/admin/team': [ROLES.SUPER_ADMIN, ROLES.STAFF],
    '/admin/settings': [ROLES.SUPER_ADMIN, ROLES.STAFF],
    '/admin/cms': [ROLES.SUPER_ADMIN, ROLES.STAFF],

    // Hospital routes
    '/hospital': [ROLES.HOSPITAL],
    '/hospital/dashboard': [ROLES.HOSPITAL],
    '/hospital/cases': [ROLES.HOSPITAL],
    '/hospital/quotes': [ROLES.HOSPITAL],
    '/hospital/leads': [ROLES.HOSPITAL],
    '/hospital/team': [ROLES.HOSPITAL],
    '/hospital/profile': [ROLES.HOSPITAL],
    '/hospital/analytics': [ROLES.HOSPITAL],
    '/hospital/calendar': [ROLES.HOSPITAL],
    '/hospital/communication': [ROLES.HOSPITAL],
    '/hospital/documents': [ROLES.HOSPITAL],

    // Patient routes
    '/patient': [ROLES.PATIENT],
    '/patient/dashboard': [ROLES.PATIENT],
    '/patient/cases': [ROLES.PATIENT],
    '/patient/appointments': [ROLES.PATIENT],
    '/patient/messages': [ROLES.PATIENT],
    '/patient/payments': [ROLES.PATIENT],
    '/patient/profile': [ROLES.PATIENT],

    // Doctor routes
    '/doctor': [ROLES.DOCTOR],
    '/doctor/dashboard': [ROLES.DOCTOR],
    '/doctor/cases': [ROLES.DOCTOR],
    '/doctor/profile': [ROLES.DOCTOR],
};

/**
 * API route access matrix
 */
const API_ROUTE_ACCESS_MATRIX: Record<string, Role[]> = {
    '/api/admin': [ROLES.SUPER_ADMIN, ROLES.STAFF],
    '/api/hospital': [ROLES.HOSPITAL],
    '/api/patient': [ROLES.PATIENT],
    '/api/doctor': [ROLES.DOCTOR],
};

/**
 * Check if a role has access to a route
 */
export function hasRouteAccess(pathname: string, role: Role | null | undefined): boolean {
    if (!role) return false;

    // Check exact match first
    if (ROUTE_ACCESS_MATRIX[pathname]) {
        return ROUTE_ACCESS_MATRIX[pathname].includes(role);
    }

    // Check prefix matches
    for (const [route, allowedRoles] of Object.entries(ROUTE_ACCESS_MATRIX)) {
        if (pathname.startsWith(route + '/') || pathname === route) {
            return allowedRoles.includes(role);
        }
    }

    return false;
}

/**
 * Check if a role has access to an API route
 */
export function hasApiRouteAccess(pathname: string, role: Role | null | undefined): boolean {
    if (!role) return false;

    // Check exact match first
    if (API_ROUTE_ACCESS_MATRIX[pathname]) {
        return API_ROUTE_ACCESS_MATRIX[pathname].includes(role);
    }

    // Check prefix matches
    for (const [route, allowedRoles] of Object.entries(API_ROUTE_ACCESS_MATRIX)) {
        if (pathname.startsWith(route + '/') || pathname === route) {
            return allowedRoles.includes(role);
        }
    }

    return false;
}

/**
 * Get allowed roles for a route
 */
export function getAllowedRoles(pathname: string): Role[] {
    // Check exact match first
    if (ROUTE_ACCESS_MATRIX[pathname]) {
        return ROUTE_ACCESS_MATRIX[pathname];
    }

    // Check prefix matches
    for (const [route, allowedRoles] of Object.entries(ROUTE_ACCESS_MATRIX)) {
        if (pathname.startsWith(route + '/') || pathname === route) {
            return allowedRoles;
        }
    }

    return [];
}

/**
 * Check if user is admin (SUPER_ADMIN or STAFF)
 */
export function isAdminRole(role: Role | null | undefined): boolean {
    if (!role) return false;
    return role === ROLES.SUPER_ADMIN || role === ROLES.STAFF;
}

/**
 * Check if user is super admin
 */
export function isSuperAdminRole(role: Role | null | undefined): boolean {
    if (!role) return false;
    return role === ROLES.SUPER_ADMIN;
}

/**
 * Check if user is hospital
 */
export function isHospitalRole(role: Role | null | undefined): boolean {
    if (!role) return false;
    return role === ROLES.HOSPITAL;
}

/**
 * Check if user is patient
 */
export function isPatientRole(role: Role | null | undefined): boolean {
    if (!role) return false;
    return role === ROLES.PATIENT;
}

/**
 * Check if user is doctor
 */
export function isDoctorRole(role: Role | null | undefined): boolean {
    if (!role) return false;
    return role === ROLES.DOCTOR;
}

/**
 * Verify resource ownership - ensures user can only access their own resources
 */
export function verifyResourceOwnership(
    resourceUserId: string | null | undefined,
    sessionUserId: string | null | undefined,
    userRole: Role | null | undefined
): { allowed: boolean; error?: string } {
    if (!sessionUserId) {
        return {
            allowed: false,
            error: 'Unauthorized - Authentication required',
        };
    }

    // Admins can access all resources
    if (isAdminRole(userRole)) {
        return { allowed: true };
    }

    // Users can only access their own resources
    if (resourceUserId !== sessionUserId) {
        return {
            allowed: false,
            error: 'Forbidden - You can only access your own resources',
        };
    }

    return { allowed: true };
}
