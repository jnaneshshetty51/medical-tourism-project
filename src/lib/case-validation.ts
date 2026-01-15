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
 * Validate email format
 */
function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate phone number format (basic validation)
 */
function isValidPhone(phone: string): boolean {
    // Remove all non-digit characters
    const digitsOnly = phone.replace(/\D/g, '');
    // Check if it has at least 7 digits (minimum for a phone number)
    return digitsOnly.length >= 7;
}

/**
 * Validate treatment type is not generic/empty
 */
function isValidTreatmentType(treatmentType: string): boolean {
    if (!treatmentType || treatmentType.trim().length === 0) {
        return false;
    }
    
    // Reject generic values
    const invalidValues = ['other', 'none', 'not sure', 'unknown', 'select', 'choose'];
    const normalized = treatmentType.toLowerCase().trim();
    
    return !invalidValues.includes(normalized) && normalized.length >= 3;
}

/**
 * Validate destination is not generic/empty
 */
function isValidDestination(destination: string): boolean {
    if (!destination || destination.trim().length === 0) {
        return false;
    }
    
    // Reject generic values
    const invalidValues = ['none', 'not sure', 'unknown', 'select', 'choose', 'any'];
    const normalized = destination.toLowerCase().trim();
    
    return !invalidValues.includes(normalized) && normalized.length >= 2;
}

/**
 * Validate medical information is meaningful
 */
function hasValidMedicalInfo(data: CaseSubmissionData): boolean {
    // At least one of these should have meaningful content
    const diagnosis = data.diagnosis?.trim() || '';
    const existingConditions = data.existingConditions?.trim() || '';
    const duration = data.duration?.trim() || '';
    
    // Check if diagnosis is meaningful (not just generic text)
    if (diagnosis.length >= 10) {
        const invalidDiagnosis = ['none', 'not sure', 'unknown', 'no diagnosis', 'to be determined'];
        const normalized = diagnosis.toLowerCase();
        if (!invalidDiagnosis.some(inv => normalized.includes(inv))) {
            return true;
        }
    }
    
    // Check if existing conditions are provided
    if (existingConditions.length >= 5) {
        return true;
    }
    
    // Check if duration is provided
    if (duration.length >= 3) {
        return true;
    }
    
    return false;
}

/**
 * Validate minimum required data for case submission
 */
export function validateCaseSubmission(data: CaseSubmissionData): ValidationResult {
    const errors: ValidationError[] = [];

    // Validate mandatory patient information
    if (!data.fullName || data.fullName.trim().length < 2) {
        errors.push({
            field: 'fullName',
            message: MANDATORY_FIELDS.fullName,
        });
    }

    if (!data.email || !isValidEmail(data.email)) {
        errors.push({
            field: 'email',
            message: data.email ? 'Please provide a valid email address' : MANDATORY_FIELDS.email,
        });
    }

    if (!data.whatsapp || !isValidPhone(data.whatsapp)) {
        errors.push({
            field: 'whatsapp',
            message: data.whatsapp ? 'Please provide a valid phone number' : MANDATORY_FIELDS.whatsapp,
        });
    }

    // Validate mandatory treatment information
    if (!data.treatmentType || !isValidTreatmentType(data.treatmentType)) {
        errors.push({
            field: 'treatmentType',
            message: data.treatmentType 
                ? 'Please select a specific treatment type' 
                : MANDATORY_FIELDS.treatmentType,
        });
    }

    if (!data.preferredDestination || !isValidDestination(data.preferredDestination)) {
        errors.push({
            field: 'preferredDestination',
            message: data.preferredDestination 
                ? 'Please select a specific destination' 
                : MANDATORY_FIELDS.preferredDestination,
        });
    }

    // Validate medical information
    if (!hasValidMedicalInfo(data)) {
        errors.push({
            field: 'diagnosis',
            message: 'Please provide at least a brief description of your medical condition, symptoms, or diagnosis. This helps our medical team prepare an accurate treatment plan.',
        });
    }

    // Optional but recommended validations
    if (data.age) {
        const ageNum = parseInt(data.age);
        if (isNaN(ageNum) || ageNum < 1 || ageNum > 150) {
            errors.push({
                field: 'age',
                message: 'Please provide a valid age',
            });
        }
    }

    if (data.gender && !['male', 'female', 'other', 'prefer-not-to-say'].includes(data.gender.toLowerCase())) {
        errors.push({
            field: 'gender',
            message: 'Please select a valid gender option',
        });
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

/**
 * Validate case data for admin-created cases
 */
export function validateAdminCaseCreation(data: {
    patientId?: string;
    treatmentType?: string;
    destinationCity?: string;
    medicalInfo?: any;
}): ValidationResult {
    const errors: ValidationError[] = [];

    if (!data.patientId) {
        errors.push({
            field: 'patientId',
            message: 'Patient is required',
        });
    }

    if (!data.treatmentType || data.treatmentType.trim().length < 3) {
        errors.push({
            field: 'treatmentType',
            message: 'Treatment type is required and must be specific',
        });
    }

    if (!data.destinationCity || data.destinationCity.trim().length < 2) {
        errors.push({
            field: 'destinationCity',
            message: 'Destination city is required',
        });
    }

    if (!data.medicalInfo || 
        (typeof data.medicalInfo === 'object' && Object.keys(data.medicalInfo).length === 0) ||
        (typeof data.medicalInfo === 'string' && data.medicalInfo.trim().length < 10)) {
        errors.push({
            field: 'medicalInfo',
            message: 'Medical information is required (minimum 10 characters)',
        });
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

/**
 * Get user-friendly error message for a field
 */
export function getFieldErrorMessage(field: string, errors: ValidationError[]): string | null {
    const error = errors.find(e => e.field === field);
    return error?.message || null;
}

/**
 * Check if case has minimum data quality for processing
 */
export function hasMinimumDataQuality(data: CaseSubmissionData): {
    hasMinimumData: boolean;
    missingFields: string[];
} {
    const missingFields: string[] = [];

    // Check critical fields
    if (!data.treatmentType || !isValidTreatmentType(data.treatmentType)) {
        missingFields.push('treatmentType');
    }

    if (!data.preferredDestination || !isValidDestination(data.preferredDestination)) {
        missingFields.push('preferredDestination');
    }

    if (!hasValidMedicalInfo(data)) {
        missingFields.push('medicalInfo');
    }

    return {
        hasMinimumData: missingFields.length === 0,
        missingFields,
    };
}

