"use strict";
/**
 * Next Action Detector Utilities
 * Detects next actions for patients, hospitals, and admins based on case data
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectPatientNextActions = detectPatientNextActions;
exports.detectAdminNextActions = detectAdminNextActions;
/**
 * Detect next actions for a patient based on their cases
 */
function detectPatientNextActions(cases) {
    const actions = [];
    if (cases.length === 0) {
        return [{
                id: 'no-cases',
                priority: 'high',
                title: 'Get Started',
                description: 'Start your medical journey by getting a free treatment plan',
                actionLabel: 'Get Treatment Plan',
                actionUrl: '/get-treatment-plan',
                icon: '🚀',
            }];
    }
    // Check each case for pending actions
    for (const caseItem of cases) {
        // Check for pending payments
        const pendingPayments = caseItem.payments?.filter((p) => p.status === 'PENDING' || p.status === 'REQUESTED') || [];
        if (pendingPayments.length > 0) {
            const totalPending = pendingPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
            actions.push({
                id: `payment-${caseItem.id}`,
                priority: 'high',
                title: 'Complete Payment',
                description: `Pay ${caseItem.payments[0]?.currency || 'USD'} ${totalPending.toFixed(2)} to proceed with your treatment`,
                actionLabel: 'Make Payment',
                actionUrl: `/patient/cases/${caseItem.id}?tab=payments`,
                icon: '💳',
                urgency: 'Payment required to continue',
            });
        }
        // Check for quotes to accept
        const pendingQuotes = caseItem.quotes?.filter((q) => q.moderationStatus === 'APPROVED' && q.status !== 'ACCEPTED' && q.status !== 'REJECTED') || [];
        if (pendingQuotes.length > 0) {
            actions.push({
                id: `quote-${caseItem.id}`,
                priority: 'high',
                title: 'Review Quotes',
                description: `You have ${pendingQuotes.length} quote${pendingQuotes.length > 1 ? 's' : ''} ready for review. Compare and select the best option for you.`,
                actionLabel: 'View Quotes',
                actionUrl: `/patient/cases/${caseItem.id}?tab=quotes`,
                icon: '💰',
                urgency: 'Quotes are waiting for your decision',
            });
        }
        // Check for documents to upload
        if (caseItem.status === 'NEW' || caseItem.status === 'QUOTE_SHARED') {
            const documents = caseItem.documents ? (typeof caseItem.documents === 'string' ? JSON.parse(caseItem.documents) : caseItem.documents) : [];
            const requiredDocs = documents.filter((d) => d.required && !d.uploaded);
            if (requiredDocs.length > 0) {
                actions.push({
                    id: `documents-${caseItem.id}`,
                    priority: 'medium',
                    title: 'Upload Documents',
                    description: `Upload ${requiredDocs.length} required document${requiredDocs.length > 1 ? 's' : ''} to proceed with your case`,
                    actionLabel: 'Upload Documents',
                    actionUrl: `/patient/cases/${caseItem.id}?tab=documents`,
                    icon: '📄',
                });
            }
        }
        // Check for medical opinions to review
        const medicalOpinions = caseItem.medicalOpinions?.filter((mo) => mo.status === 'SHARED_WITH_PATIENT') || [];
        if (medicalOpinions.length > 0) {
            actions.push({
                id: `medical-opinion-${caseItem.id}`,
                priority: 'medium',
                title: 'Review Medical Opinion',
                description: 'Your doctor has shared a medical opinion. Please review the clinical assessment.',
                actionLabel: 'View Medical Opinion',
                actionUrl: `/patient/cases/${caseItem.id}?tab=medical-opinions`,
                icon: '🩺',
            });
        }
        // Check for travel coordination updates
        if (caseItem.travelCoordination && caseItem.travelPlan) {
            const needsAction = caseItem.travelPlan.visaStatus === 'PENDING' ||
                caseItem.travelPlan.flightStatus === 'NOT_BOOKED' ||
                caseItem.travelPlan.hotelStatus === 'NOT_BOOKED';
            if (needsAction) {
                actions.push({
                    id: `travel-${caseItem.id}`,
                    priority: 'medium',
                    title: 'Travel Coordination',
                    description: 'Your travel arrangements are being coordinated. Check the latest updates.',
                    actionLabel: 'View Travel Details',
                    actionUrl: `/patient/cases/${caseItem.id}?tab=travel`,
                    icon: '✈️',
                });
            }
        }
    }
    // Sort by priority (high first)
    return actions.sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
}
/**
 * Detect next actions for admin based on cases and tasks
 */
function detectAdminNextActions(cases, tasks) {
    const actions = [];
    // Check for cases pending review
    const pendingReview = cases?.filter((c) => c.status === 'PENDING_REVIEW') || [];
    if (pendingReview.length > 0) {
        actions.push({
            id: 'pending-review',
            priority: 'high',
            title: 'Review Pending Cases',
            description: `${pendingReview.length} case${pendingReview.length > 1 ? 's' : ''} waiting for admin review`,
            actionLabel: 'Review Cases',
            actionUrl: '/admin/cases?status=PENDING_REVIEW',
            icon: '👀',
            urgency: 'Action required',
        });
    }
    // Check for unassigned cases
    const unassigned = cases?.filter((c) => c.status === 'NEW' && !c.assignedToId) || [];
    if (unassigned.length > 0) {
        actions.push({
            id: 'unassigned-cases',
            priority: 'high',
            title: 'Assign Cases',
            description: `${unassigned.length} case${unassigned.length > 1 ? 's' : ''} need to be assigned to staff`,
            actionLabel: 'Assign Cases',
            actionUrl: '/admin/cases?status=NEW&assignedTo=unassigned',
            icon: '👤',
        });
    }
    // Check for pending tasks
    const pendingTasks = tasks?.filter((t) => t.status === 'PENDING') || [];
    if (pendingTasks.length > 0) {
        actions.push({
            id: 'pending-tasks',
            priority: 'medium',
            title: 'Complete Tasks',
            description: `${pendingTasks.length} task${pendingTasks.length > 1 ? 's' : ''} pending completion`,
            actionLabel: 'View Tasks',
            actionUrl: '/admin/tasks',
            icon: '✅',
        });
    }
    return actions.sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
}
//# sourceMappingURL=next-action-detector.js.map