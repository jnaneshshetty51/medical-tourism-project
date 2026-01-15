"use strict";
/**
 * Case submission validation utilities
 * Ensures minimum required data before case creation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateCaseSubmission = validateCaseSubmission;
/**
 * Mandatory fields for case submission
 */
const MANDATORY_FIELDS = {
    // Patient information
    fullName: 'Full name is required',
    email: 'Email address is required',
    whatsapp: 'WhatsApp/Phone number is required',
    // Treatment information
    treatmentType: 'Treatment type is required',
    preferredDestination: 'Preferred destination is required',
    // Medical information (at least one of these should be provided)
    diagnosis: 'Medical diagnosis or symptoms description is required',
};
/**
 * Validates case submission data
 */
function validateCaseSubmission(data) {
    const errors = [];
    // Check mandatory fields
    for (const [field, message] of Object.entries(MANDATORY_FIELDS)) {
        const value = data[field];
        if (!value || (typeof value === 'string' && value.trim() === '')) {
            errors.push({ field, message });
        }
    }
    // Email validation
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        errors.push({ field: 'email', message: 'Invalid email address format' });
    }
    return {
        valid: errors.length === 0,
        errors,
    };
}
//# sourceMappingURL=case-validation.js.map