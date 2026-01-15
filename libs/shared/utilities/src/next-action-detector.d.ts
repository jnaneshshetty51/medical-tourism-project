/**
 * Next Action Detector Utilities
 * Detects next actions for patients, hospitals, and admins based on case data
 */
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
export declare function detectPatientNextActions(cases: any[]): NextAction[];
/**
 * Detect next actions for admin based on cases and tasks
 */
export declare function detectAdminNextActions(cases: any[], tasks: any[]): NextAction[];
//# sourceMappingURL=next-action-detector.d.ts.map