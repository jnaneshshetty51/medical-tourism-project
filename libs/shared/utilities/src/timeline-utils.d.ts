export type TimelineEventType = 'STATUS' | 'CHAT' | 'DOCUMENT' | 'NOTE' | 'PAYMENT' | 'TASK' | 'SYSTEM' | 'CLINICAL';
export interface TimelineEvent {
    id: string;
    type: TimelineEventType;
    action: string;
    details: string;
    performedBy: {
        name: string | null;
        role: string | null;
    } | string | null;
    createdAt: Date;
    metadata?: any;
}
/**
 * Generate unified timeline from case data
 * Filters events based on user role
 */
export declare function getUnifiedTimeline(caseData: any, role: 'ADMIN' | 'PATIENT' | 'HOSPITAL' | 'DOCTOR'): TimelineEvent[];
//# sourceMappingURL=timeline-utils.d.ts.map