"use strict";
/**
 * Case Status Validation Utilities
 * Validates case status transitions
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateCaseStatusTransition = validateCaseStatusTransition;
exports.getValidNextStatuses = getValidNextStatuses;
/**
 * Valid case status transitions
 */
const VALID_TRANSITIONS = {
    NEW: ['PENDING_REVIEW', 'REVIEW', 'QUOTE_SHARED', 'CLOSED'],
    PENDING_REVIEW: ['REVIEW', 'NEW', 'CLOSED'],
    REVIEW: ['QUOTE_SHARED', 'IN_PROGRESS', 'CLOSED'],
    QUOTE_SHARED: ['PAYMENT_PENDING', 'IN_PROGRESS', 'CLOSED'],
    PAYMENT_PENDING: ['PAID', 'IN_PROGRESS', 'CLOSED'],
    PAID: ['IN_PROGRESS', 'TRAVEL_COORDINATION', 'CLOSED'],
    TRAVEL_COORDINATION: ['IN_PROGRESS', 'CLOSED'],
    IN_PROGRESS: ['POST_TREATMENT', 'COMPLETED', 'CLOSED'],
    POST_TREATMENT: ['COMPLETED', 'CLOSED'],
    COMPLETED: ['CLOSED'],
    CLOSED: [], // Terminal state
};
/**
 * Validate if a case status transition is allowed
 */
function validateCaseStatusTransition(currentStatus, newStatus) {
    // Same status is always allowed
    if (currentStatus === newStatus) {
        return {
            from: currentStatus,
            to: newStatus,
            allowed: true,
        };
    }
    // Check if transition is in valid transitions
    const allowedTransitions = VALID_TRANSITIONS[currentStatus] || [];
    const isAllowed = allowedTransitions.includes(newStatus);
    return {
        from: currentStatus,
        to: newStatus,
        allowed: isAllowed,
        reason: isAllowed ? undefined : `Transition from ${currentStatus} to ${newStatus} is not allowed. Valid transitions: ${allowedTransitions.join(', ')}`,
    };
}
/**
 * Get all valid next statuses for a given current status
 */
function getValidNextStatuses(currentStatus) {
    return VALID_TRANSITIONS[currentStatus] || [];
}
//# sourceMappingURL=case-status-validation.js.map