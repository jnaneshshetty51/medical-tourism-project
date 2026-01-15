export type UnifiedStatus =
    | 'NEW'
    | 'UNDER_REVIEW'
    | 'HOSPITAL_RESPONDED'
    | 'DOCTOR_CONFIRMED'
    | 'PATIENT_ACCEPTED'
    | 'PAYMENT_PENDING'
    | 'PAID'
    | 'TRAVEL_BOOKED'
    | 'TREATMENT_IN_PROGRESS'
    | 'COMPLETED'
    | 'CLOSED';

export interface CaseStatusMetadata {
    label: string;
    variant: 'default' | 'info' | 'success' | 'warning' | 'danger' | 'purple';
    icon?: string;
}

export const STATUS_METADATA: Record<UnifiedStatus, CaseStatusMetadata> = {
    NEW: { label: 'New', variant: 'info', icon: '🆕' },
    UNDER_REVIEW: { label: 'Under Review', variant: 'warning', icon: '⏳' },
    HOSPITAL_RESPONDED: { label: 'Hospital Responded', variant: 'purple', icon: '🏥' },
    DOCTOR_CONFIRMED: { label: 'Doctor Confirmed', variant: 'success', icon: '👨‍⚕️' },
    PATIENT_ACCEPTED: { label: 'Patient Accepted', variant: 'success', icon: '✅' },
    PAYMENT_PENDING: { label: 'Payment Pending', variant: 'warning', icon: '💰' },
    PAID: { label: 'Paid', variant: 'default', icon: '💵' },
    TRAVEL_BOOKED: { label: 'Travel Booked', variant: 'info', icon: '✈️' },
    TREATMENT_IN_PROGRESS: { label: 'In Treatment', variant: 'info', icon: '🏥' },
    COMPLETED: { label: 'Completed', variant: 'default', icon: '🌟' },
    CLOSED: { label: 'Closed', variant: 'default', icon: '📁' },
};

/**
 * Derives the unified display status based on the complex state of a case.
 */
export function getCaseUnifiedStatus(caseData: any): UnifiedStatus {
    if (!caseData) return 'NEW';

    // 1. Terminal statuses
    if (caseData.status === 'CLOSED') return 'CLOSED';
    if (caseData.status === 'COMPLETED') return 'COMPLETED';

    // 2. Acceptance & Payment
    const quotes = caseData.quotes || [];
    const acceptedQuote = quotes.find((q: any) => q.status === 'ACCEPTED');

    if (acceptedQuote) {
        // If accepted, check payment
        const payments = caseData.payments || [];
        const hasPaid = payments.some((p: any) => p.status === 'PAID' || p.status === 'COMPLETED');
        if (hasPaid) {
            if (caseData.status === 'TRAVEL_BOOKED') return 'TRAVEL_BOOKED';
            if (caseData.status === 'IN_PROGRESS') return 'TREATMENT_IN_PROGRESS';
            return 'PAID';
        }
        return 'PATIENT_ACCEPTED';
    }

    // 3. Clinical & Moderation
    const hospitalAssignments = caseData.hospitalAssignments || [];
    const hasApprovedOpinion = hospitalAssignments.some((a: any) => a.status === 'APPROVED');
    if (hasApprovedOpinion) return 'DOCTOR_CONFIRMED';

    const hasApprovedQuote = quotes.some((q: any) => q.moderationStatus === 'APPROVED');
    if (hasApprovedQuote) return 'HOSPITAL_RESPONDED';

    // 4. Early stages
    if (caseData.status === 'PENDING_REVIEW' || caseData.status === 'REVIEW' || caseData.assignedToId) {
        return 'UNDER_REVIEW';
    }

    return 'NEW';
}
