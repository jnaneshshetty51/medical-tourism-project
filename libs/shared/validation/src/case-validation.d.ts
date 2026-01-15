/**
 * Case submission validation utilities
 * Ensures minimum required data before case creation
 */
export interface CaseSubmissionData {
    fullName?: string;
    email?: string;
    whatsapp?: string;
    age?: string;
    gender?: string;
    country?: string;
    city?: string;
    treatmentType?: string;
    preferredDestination?: string;
    travelTiming?: string;
    packageType?: string;
    diagnosis?: string;
    duration?: string;
    existingConditions?: string;
    medications?: string;
    allergies?: string;
    files?: File[];
}
export interface ValidationError {
    field: string;
    message: string;
}
export interface ValidationResult {
    valid: boolean;
    errors: ValidationError[];
}
/**
 * Validates case submission data
 */
export declare function validateCaseSubmission(data: CaseSubmissionData): ValidationResult;
//# sourceMappingURL=case-validation.d.ts.map