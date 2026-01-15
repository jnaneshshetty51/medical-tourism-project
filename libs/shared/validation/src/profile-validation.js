"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validatePatientProfile = validatePatientProfile;
const shared_utilities_1 = require("@medical-tourism-project/shared-utilities");
/**
 * Validates a user's profile completeness based on platform rules.
 * @param userId The ID of the user to validate.
 * @param caseId Optional case ID to check for case-specific requirements (like medical reports).
 */
async function validatePatientProfile(userId, caseId) {
    const user = await shared_utilities_1.prisma.user.findUnique({
        where: { id: userId },
        include: {
            createdCases: {
                where: caseId ? { id: caseId } : undefined,
                include: {
                    files: {
                        where: { category: 'MEDICAL_REPORT' },
                    },
                },
            },
        },
    });
    if (!user) {
        return {
            isValid: false,
            missingFields: ['User not found'],
            isOverridden: false,
        };
    }
    const missingFields = [];
    // 1. Basic Info
    if (!user.name)
        missingFields.push('Full Name');
    if (!user.phone)
        missingFields.push('Phone Number');
    if (!user.country)
        missingFields.push('Country');
    if (!user.city)
        missingFields.push('City');
    // 2. Contact Verification
    if (!user.emailVerified)
        missingFields.push('Email Verification');
    if (!user.phoneVerified)
        missingFields.push('Phone Verification');
    // 3. Passport Details (Mandatory unless overridden)
    if (!user.profileOverride) {
        if (!user.passportNumber)
            missingFields.push('Passport Number');
        if (!user.passportExpiry)
            missingFields.push('Passport Expiry');
        if (user.passportExpiry && new Date(user.passportExpiry) < new Date()) {
            missingFields.push('Valid Passport (Currently Expired)');
        }
    }
    // 4. Medical Reports (At least one medical report required for the case)
    if (caseId) {
        const targetCase = user.createdCases.find((c) => c.id === caseId);
        if (!targetCase || (targetCase.files && targetCase.files.length === 0)) {
            missingFields.push('Medical Report (At least one required)');
        }
    }
    return {
        isValid: user.profileOverride || missingFields.length === 0,
        missingFields,
        isOverridden: user.profileOverride || false,
    };
}
//# sourceMappingURL=profile-validation.js.map