/**
 * Utility functions to filter case data for doctors
 * Doctors should only see clinically relevant information:
 * - Medical history and reports
 * - Patient information (for clinical context)
 * - Documents and clinical records
 * - Questions and messages
 *
 * Doctors should NOT see:
 * - Pricing, quotes, or commercial information
 * - Travel coordination details
 * - Payment information (except consultation payment status)
 * - Hospital financial data
 */
export interface SanitizedCaseForDoctor {
    id: string;
    status: string;
    treatmentType: string | null;
    medicalInfo: any;
    patient: {
        name: string;
        email: string;
        phone: string | null;
        country: string | null;
        image: string | null;
    };
    isConsultationPaid: boolean;
    documents: any[];
    messages: any[];
    history: any[];
    assignment: {
        role: string;
        status: string;
        notes: string | null;
        assignedAt: Date;
    };
    unifiedTimeline: any[];
    hospitalAssignmentStatus: string;
    hospitalMedicalInfo: {
        opinion: string | null;
        plan: string | null;
    };
    referenceNumber?: string;
    createdAt: Date;
    updatedAt: Date;
}
/**
 * Sanitize case data for doctor view
 * Removes all pricing, quotes, travel, and commercial data
 */
export declare function sanitizeCaseForDoctor(caseData: any, isConsultationPaid?: boolean): SanitizedCaseForDoctor;
/**
 * Sanitize case list for doctor dashboard
 * Returns minimal case information for list view
 */
export declare function sanitizeCaseListForDoctor(cases: any[]): any[];
//# sourceMappingURL=doctor-data-filter.d.ts.map