/**
 * Helper functions to integrate notification triggers into existing services
 * This makes it easy to add notification triggers to existing code
 */

import { NotificationAutomationService } from './notification-automation.service';

const automationService = new NotificationAutomationService();

/**
 * Trigger notification when case status changes
 * Call this after updating case status in your service
 */
export async function triggerCaseStatusChange(
    caseId: string,
    newStatus: string,
    oldStatus?: string
): Promise<void> {
    try {
        await automationService.onCaseStatusChange(caseId, newStatus, oldStatus || '');
    } catch (error) {
        console.error('Error triggering case status change notification:', error);
        // Don't throw - notification failure shouldn't break the main operation
    }
}

/**
 * Trigger notification when medical opinion is submitted
 * Call this after creating a medical opinion
 */
export async function triggerOpinionSubmitted(opinionId: string, caseId: string): Promise<void> {
    try {
        await automationService.onOpinionSubmitted(opinionId, caseId);
    } catch (error) {
        console.error('Error triggering opinion submitted notification:', error);
    }
}

/**
 * Trigger notification when payment is due
 * Call this when a payment becomes due
 */
export async function triggerPaymentDue(paymentId: string, caseId: string): Promise<void> {
    try {
        await automationService.onPaymentDue(paymentId, caseId);
    } catch (error) {
        console.error('Error triggering payment due notification:', error);
    }
}

/**
 * Trigger notification when SLA is breached
 * Call this when an SLA breach is detected
 */
export async function triggerSLABreach(
    caseId: string,
    slaType: string,
    breachTime?: Date
): Promise<void> {
    try {
        await automationService.onSLABreach(caseId, slaType, breachTime || new Date());
    } catch (error) {
        console.error('Error triggering SLA breach notification:', error);
    }
}

/**
 * Trigger notification for travel milestone
 * Call this when a travel milestone is reached
 */
export async function triggerTravelMilestone(
    travelPlanId: string,
    milestone: string,
    caseId: string
): Promise<void> {
    try {
        await automationService.onTravelMilestone(travelPlanId, milestone, caseId);
    } catch (error) {
        console.error('Error triggering travel milestone notification:', error);
    }
}
