/**
 * Super Admin App - Role Definitions
 */

export enum AdminRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  OPERATIONS_ADMIN = 'OPERATIONS_ADMIN',
  MEDICAL_ADMIN = 'MEDICAL_ADMIN',
  FINANCE_ADMIN = 'FINANCE_ADMIN',
  COMPLIANCE_ADMIN = 'COMPLIANCE_ADMIN',
}

export interface RolePermissions {
  canAccessFinancialOverrides: boolean;
  canApprovePartnerOnboarding: boolean;
  canControlPolicyRules: boolean;
  canControlCaseLifecycle: boolean;
  canCoordinateHospitals: boolean;
  canEnforceSLA: boolean;
  canReviewMedicalCompliance: boolean;
  canApproveCaseEligibility: boolean;
  canCheckOpinionQuality: boolean;
  canManagePayments: boolean;
  canManageSettlements: boolean;
  canManageInvoices: boolean;
  canManageCommissions: boolean;
  canManageLegalDocuments: boolean;
  canViewConsentLogs: boolean;
  canManageIncidents: boolean;
  canViewAuditTrails: boolean;
}

export const ROLE_PERMISSIONS: Record<AdminRole, RolePermissions> = {
  [AdminRole.SUPER_ADMIN]: {
    canAccessFinancialOverrides: true,
    canApprovePartnerOnboarding: true,
    canControlPolicyRules: true,
    canControlCaseLifecycle: true,
    canCoordinateHospitals: true,
    canEnforceSLA: true,
    canReviewMedicalCompliance: true,
    canApproveCaseEligibility: true,
    canCheckOpinionQuality: true,
    canManagePayments: true,
    canManageSettlements: true,
    canManageInvoices: true,
    canManageCommissions: true,
    canManageLegalDocuments: true,
    canViewConsentLogs: true,
    canManageIncidents: true,
    canViewAuditTrails: true,
  },
  [AdminRole.OPERATIONS_ADMIN]: {
    canAccessFinancialOverrides: false,
    canApprovePartnerOnboarding: false,
    canControlPolicyRules: false,
    canControlCaseLifecycle: true,
    canCoordinateHospitals: true,
    canEnforceSLA: true,
    canReviewMedicalCompliance: false,
    canApproveCaseEligibility: false,
    canCheckOpinionQuality: false,
    canManagePayments: false,
    canManageSettlements: false,
    canManageInvoices: false,
    canManageCommissions: false,
    canManageLegalDocuments: false,
    canViewConsentLogs: false,
    canManageIncidents: false,
    canViewAuditTrails: true,
  },
  [AdminRole.MEDICAL_ADMIN]: {
    canAccessFinancialOverrides: false,
    canApprovePartnerOnboarding: false,
    canControlPolicyRules: false,
    canControlCaseLifecycle: false,
    canCoordinateHospitals: false,
    canEnforceSLA: false,
    canReviewMedicalCompliance: true,
    canApproveCaseEligibility: true,
    canCheckOpinionQuality: true,
    canManagePayments: false,
    canManageSettlements: false,
    canManageInvoices: false,
    canManageCommissions: false,
    canManageLegalDocuments: false,
    canViewConsentLogs: true,
    canManageIncidents: false,
    canViewAuditTrails: true,
  },
  [AdminRole.FINANCE_ADMIN]: {
    canAccessFinancialOverrides: false,
    canApprovePartnerOnboarding: false,
    canControlPolicyRules: false,
    canControlCaseLifecycle: false,
    canCoordinateHospitals: false,
    canEnforceSLA: false,
    canReviewMedicalCompliance: false,
    canApproveCaseEligibility: false,
    canCheckOpinionQuality: false,
    canManagePayments: true,
    canManageSettlements: true,
    canManageInvoices: true,
    canManageCommissions: true,
    canManageLegalDocuments: false,
    canViewConsentLogs: false,
    canManageIncidents: false,
    canViewAuditTrails: true,
  },
  [AdminRole.COMPLIANCE_ADMIN]: {
    canAccessFinancialOverrides: false,
    canApprovePartnerOnboarding: false,
    canControlPolicyRules: false,
    canControlCaseLifecycle: false,
    canCoordinateHospitals: false,
    canEnforceSLA: false,
    canReviewMedicalCompliance: false,
    canApproveCaseEligibility: false,
    canCheckOpinionQuality: false,
    canManagePayments: false,
    canManageSettlements: false,
    canManageInvoices: false,
    canManageCommissions: false,
    canManageLegalDocuments: true,
    canViewConsentLogs: true,
    canManageIncidents: true,
    canViewAuditTrails: true,
  },
};

export function getRolePermissions(role: AdminRole): RolePermissions {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS[AdminRole.OPERATIONS_ADMIN];
}

export function hasPermission(role: AdminRole, permission: keyof RolePermissions): boolean {
  const permissions = getRolePermissions(role);
  return permissions[permission] || false;
}
