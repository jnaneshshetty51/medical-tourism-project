/**
 * Case Status Validation Library
 * Enforces role-based status transition rules for case workflow
 */

export type CaseStatus =
    | 'PENDING_REVIEW'
    | 'NEW'
    | 'IN_PROGRESS'
    | 'COMPLETED'
    | 'CLOSED'
    | 'CANCELLED';

export type UserRole = 'SUPER_ADMIN' | 'STAFF' | 'HOSPITAL' | 'DOCTOR' | 'PATIENT';

interface TransitionResult {
    allowed: boolean;
    reason?: string;
}

/**
 * Define allowed status transitions per role
 * Structure: { currentStatus: { nextStatus: [allowedRoles] } }
 */
const TRANSITION_RULES: Record<CaseStatus, Partial<Record<CaseStatus, UserRole[]>>> = {
    PENDING_REVIEW: {
        NEW: ['SUPER_ADMIN', 'STAFF'],
        CANCELLED: ['PATIENT'],
    },
    NEW: {
        IN_PROGRESS: ['SUPER_ADMIN', 'STAFF'],
        CANCELLED: ['PATIENT'],
    },
    IN_PROGRESS: {
        COMPLETED: ['SUPER_ADMIN', 'STAFF', 'HOSPITAL'],
        CANCELLED: ['PATIENT'],
    },
    COMPLETED: {
        CLOSED: ['SUPER_ADMIN', 'STAFF'],
    },
    CLOSED: {
        // Terminal state - no transitions allowed
    },
    CANCELLED: {
        // Terminal state - no transitions allowed
    },
};

/**
 * Check if a status transition is allowed for a given role
 * @param currentStatus - Current case status
 * @param newStatus - Desired new status
 * @param userRole - Role of the user attempting the change
 * @returns Object with allowed flag and optional reason
 */
export function canTransitionStatus(
    currentStatus: CaseStatus,
    newStatus: CaseStatus,
    userRole: UserRole
): TransitionResult {
    // No-op transitions are always allowed
    if (currentStatus === newStatus) {
        return { allowed: true };
    }

    // Terminal states cannot be changed
    if (currentStatus === 'CLOSED') {
        return {
            allowed: false,
            reason: 'Cannot modify a CLOSED case - this is a terminal state',
        };
    }

    if (currentStatus === 'CANCELLED') {
        return {
            allowed: false,
            reason: 'Cannot modify a CANCELLED case - this is a terminal state',
        };
    }

    // Get allowed roles for this transition
    const allowedRoles = TRANSITION_RULES[currentStatus]?.[newStatus];

    // Check if transition exists
    if (!allowedRoles || allowedRoles.length === 0) {
        return {
            allowed: false,
            reason: `Invalid status transition: ${currentStatus} → ${newStatus}`,
        };
    }

    // Check if user's role is allowed
    if (!allowedRoles.includes(userRole)) {
        return {
            allowed: false,
            reason: `Role ${userRole} cannot transition from ${currentStatus} to ${newStatus}`,
        };
    }

    return { allowed: true };
}

/**
 * Get all valid next statuses for current status and user role
 * @param currentStatus - Current case status
 * @param userRole - Role of the user
 * @returns Array of allowed next statuses
 */
export function getValidNextStatuses(
    currentStatus: CaseStatus,
    userRole: UserRole
): CaseStatus[] {
    const allStatuses: CaseStatus[] = [
        'PENDING_REVIEW',
        'NEW',
        'IN_PROGRESS',
        'COMPLETED',
        'CLOSED',
        'CANCELLED',
    ];

    return allStatuses.filter((status) => {
        const result = canTransitionStatus(currentStatus, status, userRole);
        return result.allowed && status !== currentStatus;
    });
}

/**
 * Check if a status is a terminal state (cannot be changed)
 * @param status - Status to check
 * @returns True if status is terminal (CLOSED or CANCELLED)
 */
export function isTerminalStatus(status: CaseStatus): boolean {
    return status === 'CLOSED' || status === 'CANCELLED';
}

/**
 * Get human-readable status label
 * @param status - Case status
 * @returns Human-readable label
 */
export function getStatusLabel(status: CaseStatus): string {
    const labels: Record<CaseStatus, string> = {
        PENDING_REVIEW: 'Pending Review',
        NEW: 'New',
        IN_PROGRESS: 'In Progress',
        COMPLETED: 'Completed',
        CLOSED: 'Closed',
        CANCELLED: 'Cancelled',
    };
    return labels[status];
}

/**
 * Get status description for UI
 * @param status - Case status
 * @returns Description of what the status means
 */
export function getStatusDescription(status: CaseStatus): string {
    const descriptions: Record<CaseStatus, string> = {
        PENDING_REVIEW: 'Case is awaiting admin review and hospital assignment',
        NEW: 'Admin has reviewed; awaiting treatment to begin',
        IN_PROGRESS: 'Treatment is currently underway',
        COMPLETED: 'Treatment has been completed by the hospital',
        CLOSED: 'Case is finalized and archived',
        CANCELLED: 'Case was cancelled by the patient',
    };
    return descriptions[status];
}
