import { prisma } from './prisma';
export interface HospitalContext {
    membership: Awaited<ReturnType<typeof prisma.hospitalUser.findUnique>>;
    hospitalId: string;
}
/**
 * Require a valid hospital session and return hospital context
 * Throws error if session is invalid or user is not a hospital member
 */
export declare function requireHospitalSession(userId: string): Promise<HospitalContext>;
/**
 * Ensure hospital has access to a case
 * Throws error if case is not found or hospital doesn't have access
 */
export declare function ensureCaseAccess(caseId: string, hospitalId: string): Promise<{
    id: string;
    createdAt: Date;
    updatedAt: Date;
    referenceNumber: string | null;
    status: string;
    source: string | null;
    patientId: string;
    assignedToId: string | null;
    treatmentType: string | null;
    destinationCity: string | null;
    destinationCountry: string | null;
    medicalInfo: string | null;
    documents: string | null;
    internalNotes: string | null;
    hospitalResponseDueAt: Date | null;
    treatmentTimeline: string | null;
    preTreatmentChecklist: string | null;
    admissionGuide: string | null;
    postTreatmentCare: string | null;
    followUpSchedule: string | null;
    medicationPlan: string | null;
    recoveryProgress: string | null;
    dischargeSummary: string | null;
    testResults: string | null;
    isCommunicationPaused: boolean;
    disputeStatus: string;
    disputeCategory: string | null;
    disputeNotes: string | null;
    isDuplicate: boolean;
    originalCaseId: string | null;
    duplicateScore: number | null;
    duplicateReason: string | null;
}>;
/**
 * Derive hospital SLA status from case record
 */
export declare function deriveHospitalSla(caseRecord: {
    hospitalResponseDueAt: Date | null;
    createdAt: Date;
}, windowHours?: number): {
    isOverdue: boolean;
    hoursRemaining: number | null;
    hoursElapsed: number;
    dueAt: Date | null;
};
//# sourceMappingURL=hospital.d.ts.map