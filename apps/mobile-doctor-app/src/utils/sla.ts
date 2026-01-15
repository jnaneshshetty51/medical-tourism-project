/**
 * SLA (Service Level Agreement) utility functions
 */

export interface SLAStatus {
    isOverdue: boolean;
    isUrgent: boolean; // Less than 24 hours remaining
    timeRemaining: string;
    color: string;
    icon: 'checkmark-circle' | 'time' | 'warning' | 'alert-circle';
}

/**
 * Calculate SLA status based on deadline
 */
export function calculateSLAStatus(slaDeadline?: string): SLAStatus | null {
    if (!slaDeadline) {
        return null;
    }

    const deadline = new Date(slaDeadline);
    const now = new Date();
    const diffMs = deadline.getTime() - now.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    const diffDays = Math.floor(diffHours / 24);
    const remainingHours = Math.floor(diffHours % 24);

    const isOverdue = diffMs < 0;
    const isUrgent = diffHours > 0 && diffHours < 24;

    let timeRemaining: string;
    let color: string;
    let icon: SLAStatus['icon'];

    if (isOverdue) {
        const overdueHours = Math.abs(diffHours);
        const overdueDays = Math.floor(overdueHours / 24);

        if (overdueDays > 0) {
            timeRemaining = `${overdueDays}d overdue`;
        } else {
            timeRemaining = `${Math.floor(overdueHours)}h overdue`;
        }

        color = '#FF3B30'; // Red
        icon = 'alert-circle';
    } else if (isUrgent) {
        timeRemaining = `${Math.floor(diffHours)}h left`;
        color = '#FF9500'; // Orange
        icon = 'warning';
    } else if (diffDays < 3) {
        timeRemaining = `${diffDays}d ${remainingHours}h`;
        color = '#FFCC00'; // Yellow
        icon = 'time';
    } else {
        timeRemaining = `${diffDays} days`;
        color = '#34C759'; // Green
        icon = 'checkmark-circle';
    }

    return {
        isOverdue,
        isUrgent,
        timeRemaining,
        color,
        icon,
    };
}

/**
 * Get anonymized patient identifier
 */
export function getAnonymizedPatientId(caseId: string, patientId?: string): string {
    if (patientId) {
        // Use last 6 characters of patient ID
        const shortId = patientId.slice(-6).toUpperCase();
        return `Patient #${shortId}`;
    }

    // Fallback to case ID
    const shortCaseId = caseId.slice(-6).toUpperCase();
    return `Patient #${shortCaseId}`;
}
