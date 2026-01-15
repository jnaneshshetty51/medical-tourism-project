/**
 * Utility functions for data privacy and masking.
 */
/**
 * Masks an email address partially for privacy.
 * Example: "johndoe@example.com" -> "j*****@example.com"
 */
export declare function maskEmail(email: string | null | undefined): string | null;
/**
 * Masks a phone number partially for privacy.
 * Example: "+1 123 456 7890" -> "+1 ***** 7890"
 */
export declare function maskPhone(phone: string | null | undefined): string | null;
/**
 * Determines if full contact info (Email/Phone) should be revealed to Hospital/Doctor.
 *
 * Policy:
 * - Reveal if Status is 'TREATMENT_SCHEDULED', 'BOOKED', 'COMPLETED'.
 * - Reveal if Consultation is Paid (Doctor context mainly).
 */
export declare function shouldRevealContactInfo(caseStatus: string, isConsultationPaid?: boolean): boolean;
//# sourceMappingURL=privacy.d.ts.map