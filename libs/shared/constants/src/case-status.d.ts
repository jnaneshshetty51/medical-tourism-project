export type UnifiedStatus = 'NEW' | 'UNDER_REVIEW' | 'HOSPITAL_RESPONDED' | 'DOCTOR_CONFIRMED' | 'PATIENT_ACCEPTED' | 'PAYMENT_PENDING' | 'PAID' | 'TRAVEL_BOOKED' | 'TREATMENT_IN_PROGRESS' | 'COMPLETED' | 'CLOSED';
export interface CaseStatusMetadata {
    label: string;
    variant: 'default' | 'info' | 'success' | 'warning' | 'danger' | 'purple';
    icon?: string;
}
export declare const STATUS_METADATA: Record<UnifiedStatus, CaseStatusMetadata>;
/**
 * Derives the unified display status based on the complex state of a case.
 */
export declare function getCaseUnifiedStatus(caseData: any): UnifiedStatus;
//# sourceMappingURL=case-status.d.ts.map