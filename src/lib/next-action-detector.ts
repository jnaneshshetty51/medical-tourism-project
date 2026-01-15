import { Case, Quote, Payment, CaseHospitalAssignment, CaseTask } from '@prisma/client';

export interface NextAction {
    id: string;
    priority: 'high' | 'medium' | 'low';
    title: string;
    description: string;
    actionLabel: string;
    actionUrl: string;
    icon: string;
    urgency?: string;
}

/**
 * Detect next actions for a patient based on their cases
 */
export function detectPatientNextActions(cases: any[]): NextAction[] {
    const actions: NextAction[] = [];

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
        const pendingPayments = caseItem.payments?.filter((p: any) => 
            p.status === 'PENDING' || p.status === 'REQUESTED'
        ) || [];

        if (pendingPayments.length > 0) {
            const totalPending = pendingPayments.reduce((sum: number, p: any) => sum + p.amount, 0);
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
        const pendingQuotes = caseItem.quotes?.filter((q: any) => 
            q.moderationStatus === 'APPROVED' && q.status !== 'ACCEPTED' && q.status !== 'REJECTED'
        ) || [];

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
            const documents = caseItem.documents ? JSON.parse(caseItem.documents) : [];
            const requiredDocs = documents.filter((d: any) => d.required && !d.uploaded);
            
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
        const medicalOpinions = caseItem.medicalOpinions?.filter((mo: any) => 
            mo.status === 'SHARED_WITH_PATIENT'
        ) || [];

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
            const needsAction = 
                caseItem.travelPlan.visaStatus === 'PENDING' ||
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
 * Detect next actions for a hospital based on their assignments
 */
export function detectHospitalNextActions(assignments: any[], quotes: any[], tasks: any[]): NextAction[] {
    const actions: NextAction[] = [];

    // Check for pending case assignments
    const pendingAssignments = assignments?.filter((a: any) => 
        a.status === 'PENDING' || a.status === 'SUBMITTED'
    ) || [];

    if (pendingAssignments.length > 0) {
        actions.push({
            id: 'pending-assignments',
            priority: 'high',
            title: 'Respond to Case Assignments',
            description: `You have ${pendingAssignments.length} case assignment${pendingAssignments.length > 1 ? 's' : ''} waiting for your response`,
            actionLabel: 'View Assignments',
            actionUrl: '/hospital/cases?status=PENDING',
            icon: '📋',
            urgency: 'Response required',
        });
    }

    // Check for quotes to submit
    const pendingQuotes = quotes?.filter((q: any) => 
        q.status === 'DRAFT' || q.moderationStatus === 'PENDING'
    ) || [];

    if (pendingQuotes.length > 0) {
        actions.push({
            id: 'pending-quotes',
            priority: 'high',
            title: 'Submit Pending Quotes',
            description: `You have ${pendingQuotes.length} quote${pendingQuotes.length > 1 ? 's' : ''} ready to submit`,
            actionLabel: 'View Quotes',
            actionUrl: '/hospital/quotes?status=DRAFT',
            icon: '💰',
        });
    }

    // Check for overdue tasks
    const overdueTasks = tasks?.filter((t: any) => 
        t.status === 'PENDING' && t.dueDate && new Date(t.dueDate) < new Date()
    ) || [];

    if (overdueTasks.length > 0) {
        actions.push({
            id: 'overdue-tasks',
            priority: 'high',
            title: 'Complete Overdue Tasks',
            description: `You have ${overdueTasks.length} overdue task${overdueTasks.length > 1 ? 's' : ''} that need attention`,
            actionLabel: 'View Tasks',
            actionUrl: '/hospital/tasks?status=overdue',
            icon: '⚠️',
            urgency: 'Overdue',
        });
    }

    // Check for upcoming due dates
    const upcomingTasks = tasks?.filter((t: any) => 
        t.status === 'PENDING' && 
        t.dueDate && 
        new Date(t.dueDate) > new Date() &&
        new Date(t.dueDate) <= new Date(Date.now() + 24 * 60 * 60 * 1000) // Next 24 hours
    ) || [];

    if (upcomingTasks.length > 0) {
        actions.push({
            id: 'upcoming-tasks',
            priority: 'medium',
            title: 'Tasks Due Soon',
            description: `You have ${upcomingTasks.length} task${upcomingTasks.length > 1 ? 's' : ''} due within 24 hours`,
            actionLabel: 'View Tasks',
            actionUrl: '/hospital/tasks',
            icon: '⏰',
        });
    }

    return actions.sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
}

/**
 * Detect next actions for admin based on cases and tasks
 */
export function detectAdminNextActions(cases: any[], tasks: any[]): NextAction[] {
    const actions: NextAction[] = [];

    // Check for cases pending review
    const pendingReview = cases?.filter((c: any) => c.status === 'PENDING_REVIEW') || [];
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
    const unassigned = cases?.filter((c: any) => 
        c.status === 'NEW' && !c.assignedToId
    ) || [];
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
    const pendingTasks = tasks?.filter((t: any) => t.status === 'PENDING') || [];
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

    // Check for doctors pending verification
    // This would require a separate API call, but we can add it as a general action
    actions.push({
        id: 'doctor-verification',
        priority: 'medium',
        title: 'Verify Doctors',
        description: 'Review and verify doctor credentials',
        actionLabel: 'Verify Doctors',
        actionUrl: '/admin/doctors/verification?status=PENDING',
        icon: '🩺',
    });

    return actions.sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
}

