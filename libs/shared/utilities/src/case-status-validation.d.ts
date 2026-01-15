/**
 * Case Status Validation Utilities
 * Validates case status transitions
 */
export interface StatusTransition {
    from: string;
    to: string;
    allowed: boolean;
    reason?: string;
}
/**
 * Validate if a case status transition is allowed
 */
export declare function validateCaseStatusTransition(currentStatus: string, newStatus: string): StatusTransition;
/**
 * Get all valid next statuses for a given current status
 */
export declare function getValidNextStatuses(currentStatus: string): string[];
//# sourceMappingURL=case-status-validation.d.ts.map