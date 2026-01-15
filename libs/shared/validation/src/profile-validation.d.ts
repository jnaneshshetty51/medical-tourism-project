export interface ProfileValidationResult {
    isValid: boolean;
    missingFields: string[];
    isOverridden: boolean;
}
/**
 * Validates a user's profile completeness based on platform rules.
 * @param userId The ID of the user to validate.
 * @param caseId Optional case ID to check for case-specific requirements (like medical reports).
 */
export declare function validatePatientProfile(userId: string, caseId?: string): Promise<ProfileValidationResult>;
//# sourceMappingURL=profile-validation.d.ts.map