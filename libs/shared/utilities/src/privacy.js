"use strict";
/**
 * Utility functions for data privacy and masking.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.maskEmail = maskEmail;
exports.maskPhone = maskPhone;
exports.shouldRevealContactInfo = shouldRevealContactInfo;
/**
 * Masks an email address partially for privacy.
 * Example: "johndoe@example.com" -> "j*****@example.com"
 */
function maskEmail(email) {
    if (!email)
        return null;
    const [local, domain] = email.split('@');
    if (!local || !domain)
        return email; // Invalid email, return as is
    const visibleChars = Math.min(1, local.length);
    const maskedLocal = local.substring(0, visibleChars) + '*'.repeat(5);
    return `${maskedLocal}@${domain}`;
}
/**
 * Masks a phone number partially for privacy.
 * Example: "+1 123 456 7890" -> "+1 ***** 7890"
 */
function maskPhone(phone) {
    if (!phone)
        return null;
    // Simple masking: keep start and end, mask middle
    if (phone.length < 6)
        return phone; // Too short to mask meaningfully
    const start = phone.slice(0, 3);
    const end = phone.slice(-4);
    return `${start} ***** ${end}`;
}
/**
 * Determines if full contact info (Email/Phone) should be revealed to Hospital/Doctor.
 *
 * Policy:
 * - Reveal if Status is 'TREATMENT_SCHEDULED', 'BOOKED', 'COMPLETED'.
 * - Reveal if Consultation is Paid (Doctor context mainly).
 */
function shouldRevealContactInfo(caseStatus, isConsultationPaid = false) {
    const revealedStatuses = ['TREATMENT_SCHEDULED', 'BOOKED', 'COMPLETED'];
    if (revealedStatuses.includes(caseStatus)) {
        return true;
    }
    if (isConsultationPaid) {
        return true;
    }
    return false;
}
//# sourceMappingURL=privacy.js.map