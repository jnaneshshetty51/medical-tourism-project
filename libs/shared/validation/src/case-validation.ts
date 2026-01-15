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
} as const;

/**
 * Validates case submission data
 */
export function validateCaseSubmission(data: CaseSubmissionData): ValidationResult {
    const errors: ValidationError[] = [];

    // Check mandatory fields
    for (const [field, message] of Object.entries(MANDATORY_FIELDS)) {
        const value = data[field as keyof CaseSubmissionData];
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
