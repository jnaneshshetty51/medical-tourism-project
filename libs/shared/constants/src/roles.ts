/**
 * Role definitions
 */
export const ROLES = {
    SUPER_ADMIN: 'SUPER_ADMIN',
    STAFF: 'STAFF',
    HOSPITAL: 'HOSPITAL',
    DOCTOR: 'DOCTOR',
    PATIENT: 'PATIENT',
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];
