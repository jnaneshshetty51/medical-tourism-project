"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.STATUS_METADATA = void 0;
exports.getCaseUnifiedStatus = getCaseUnifiedStatus;
exports.STATUS_METADATA = {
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
function getCaseUnifiedStatus(caseData) {
    if (!caseData)
        return 'NEW';
    // 1. Terminal statuses
    if (caseData.status === 'CLOSED')
        return 'CLOSED';
    if (caseData.status === 'COMPLETED')
        return 'COMPLETED';
    // 2. Acceptance & Payment
    const quotes = caseData.quotes || [];
    const acceptedQuote = quotes.find((q) => q.status === 'ACCEPTED');
    if (acceptedQuote) {
        // If accepted, check payment
        const payments = caseData.payments || [];
        const hasPaid = payments.some((p) => p.status === 'PAID' || p.status === 'COMPLETED');
        if (hasPaid) {
            if (caseData.status === 'TRAVEL_BOOKED')
                return 'TRAVEL_BOOKED';
            if (caseData.status === 'IN_PROGRESS')
                return 'TREATMENT_IN_PROGRESS';
            return 'PAID';
        }
        return 'PATIENT_ACCEPTED';
    }
    // 3. Clinical & Moderation
    const hospitalAssignments = caseData.hospitalAssignments || [];
    const hasApprovedOpinion = hospitalAssignments.some((a) => a.status === 'APPROVED');
    if (hasApprovedOpinion)
        return 'DOCTOR_CONFIRMED';
    const hasApprovedQuote = quotes.some((q) => q.moderationStatus === 'APPROVED');
    if (hasApprovedQuote)
        return 'HOSPITAL_RESPONDED';
    // 4. Early stages
    if (caseData.status === 'PENDING_REVIEW' || caseData.status === 'REVIEW' || caseData.assignedToId) {
        return 'UNDER_REVIEW';
    }
    return 'NEW';
}
//# sourceMappingURL=case-status.js.map