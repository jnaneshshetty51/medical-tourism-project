export type CaseStatusType =
    | 'NEW_REQUEST'
    | 'UNDER_REVIEW'
    | 'ADDITIONAL_INFO_REQUESTED'
    | 'OPINION_SUBMITTED'
    | 'ESTIMATE_SUBMITTED'
    | 'PATIENT_CONFIRMED'
    | 'ADMISSION_SCHEDULED'
    | 'TREATMENT_ONGOING'
    | 'DISCHARGED'
    | 'FOLLOW_UP'
    | 'CLOSED';

export interface HospitalCase {
    id: string; // Assignment ID
    caseId: string; // The actual Case ID
    ref: string;
    status: CaseStatusType; // The case status
    assignmentStatus: string;
    treatmentType: string | null;
    destinationCity: string | null;
    patientName?: string;
    patientEmail?: string;
    hospitalName: string;
    instructions: string | null;
    dueDate: Date | string | null;
    createdAt: Date | string;
    priority?: 'NORMAL' | 'HIGH' | 'URGENT'; // Optional as it might not be in API yet
    assignedTo?: string; // Optional for frontend UI placeholder
}
