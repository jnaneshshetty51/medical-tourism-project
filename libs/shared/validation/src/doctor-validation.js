"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateDoctorForCase = validateDoctorForCase;
const shared_utilities_1 = require("@medical-tourism-project/shared-utilities");
/**
 * Validates a doctor for a specific case assignment.
 * Checks for:
 * 1. Verification status (must be VERIFIED)
 * 2. Availability (Doctor.isAvailable and Doctor.isActive)
 * 3. Specialization (Doctor.specialization matches Case.treatmentType)
 * 4. Workload (Current active assignments vs Doctor.maxCasesPerMonth)
 */
async function validateDoctorForCase(doctorId, caseId) {
    const doctor = await shared_utilities_1.prisma.doctor.findUnique({
        where: { id: doctorId },
    });
    if (!doctor) {
        return { isValid: false, error: 'Doctor not found', code: 'DOCTOR_NOT_FOUND' };
    }
    // 0. Verification Check (MANDATORY)
    if (!doctor.isVerified || doctor.verificationStatus !== 'VERIFIED') {
        return {
            isValid: false,
            error: 'Doctor must be verified by admin before assignment to cases',
            code: 'DOCTOR_NOT_VERIFIED',
            verificationStatus: doctor.verificationStatus,
        };
    }
    // 1. Availability Check
    if (!doctor.isAvailable || !doctor.isActive) {
        return {
            isValid: false,
            error: 'Doctor is currently unavailable for new assignments',
            code: 'DOCTOR_UNAVAILABLE',
        };
    }
    // 2. Specialization Check
    const caseRecord = await shared_utilities_1.prisma.case.findUnique({
        where: { id: caseId },
        select: { treatmentType: true },
    });
    if (caseRecord?.treatmentType && doctor.specialization) {
        const caseType = caseRecord.treatmentType.toLowerCase();
        const doctorSpecialty = doctor.specialization.toLowerCase();
        const additionalTreatments = doctor.treatmentTypes
            ? JSON.parse(doctor.treatmentTypes)
            : [];
        const matchesBasic = doctorSpecialty.includes(caseType) || caseType.includes(doctorSpecialty);
        const matchesAdditional = additionalTreatments.some((t) => t.toLowerCase().includes(caseType) ||
            caseType.includes(t.toLowerCase()));
        if (!matchesBasic && !matchesAdditional) {
            return {
                isValid: false,
                error: `Doctor specialty (${doctor.specialization}) does not match case treatment type (${caseRecord.treatmentType})`,
                code: 'SPECIALTY_MISMATCH',
            };
        }
    }
    // 3. Workload Check
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const monthlyAssignments = await shared_utilities_1.prisma.caseAssignment.count({
        where: {
            doctorId,
            assignedAt: { gte: startOfMonth },
            status: { notIn: ['DECLINED', 'COMPLETED'] },
        },
    });
    const limit = doctor.maxCasesPerMonth || 20;
    if (monthlyAssignments >= limit) {
        return {
            isValid: false,
            error: 'Doctor has reached their maximum case limit for this month',
            code: 'WORKLOAD_EXCEEDED',
            limit,
            current: monthlyAssignments,
        };
    }
    return { isValid: true };
}
//# sourceMappingURL=doctor-validation.js.map