export interface DoctorValidationResult {
    isValid: boolean;
    error?: string;
    code?: string;
    limit?: number;
    current?: number;
    verificationStatus?: string;
}
/**
 * Validates a doctor for a specific case assignment.
 * Checks for:
 * 1. Verification status (must be VERIFIED)
 * 2. Availability (Doctor.isAvailable and Doctor.isActive)
 * 3. Specialization (Doctor.specialization matches Case.treatmentType)
 * 4. Workload (Current active assignments vs Doctor.maxCasesPerMonth)
 */
export declare function validateDoctorForCase(doctorId: string, caseId: string): Promise<DoctorValidationResult>;
//# sourceMappingURL=doctor-validation.d.ts.map