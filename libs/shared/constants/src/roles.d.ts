/**
 * Role definitions
 */
export declare const ROLES: {
    readonly SUPER_ADMIN: "SUPER_ADMIN";
    readonly STAFF: "STAFF";
    readonly HOSPITAL: "HOSPITAL";
    readonly DOCTOR: "DOCTOR";
    readonly PATIENT: "PATIENT";
};
export type Role = typeof ROLES[keyof typeof ROLES];
//# sourceMappingURL=roles.d.ts.map