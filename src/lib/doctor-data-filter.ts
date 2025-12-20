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
    treatmentType: string;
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
    // Clinical timeline only
    unifiedTimeline: any[];
    // Hospital assignment status (for moderation workflow)
    hospitalAssignmentStatus: string;
    hospitalMedicalInfo: {
        opinion: string | null;
        plan: string | null;
    };
    // Reference number for identification
    referenceNumber?: string;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Sanitize case data for doctor view
 * Removes all pricing, quotes, travel, and commercial data
 */
export function sanitizeCaseForDoctor(caseData: any, isConsultationPaid: boolean = false): SanitizedCaseForDoctor {
    return {
        id: caseData.id,
        status: caseData.status,
        treatmentType: caseData.treatmentType || null,
        medicalInfo: caseData.medicalInfo ? (typeof caseData.medicalInfo === 'string' ? JSON.parse(caseData.medicalInfo) : caseData.medicalInfo) : null,
        patient: {
            name: caseData.patient?.name || 'Unknown',
            email: caseData.patient?.email || '',
            phone: caseData.patient?.phone || null,
            country: caseData.patient?.country || null,
            image: caseData.patient?.image || null,
        },
        isConsultationPaid,
        documents: (caseData.files || caseData.documents || []).map((doc: any) => ({
            id: doc.id,
            name: doc.name || doc.filename,
            url: doc.url || doc.fileUrl,
            type: doc.type || doc.fileType,
            createdAt: doc.createdAt,
            // Only include clinical document metadata
            category: doc.category || 'clinical',
        })),
        messages: (caseData.messages || []).map((msg: any) => ({
            id: msg.id,
            content: msg.content,
            sender: msg.sender,
            createdAt: msg.createdAt,
            // Remove any pricing/travel related message metadata
        })),
        history: (caseData.history || []).filter((h: any) => {
            // Only include clinical and assignment-related history
            const clinicalActions = [
                'CASE_CREATED',
                'DOCTOR_ASSIGNED',
                'DOCTOR_OPINION_SUBMITTED',
                'MEDICAL_OPINION_CREATED',
                'MEDICAL_OPINION_STATUS_UPDATE',
                'DOCUMENT_UPLOADED',
                'MESSAGE_SENT',
            ];
            return clinicalActions.includes(h.action) || h.action?.includes('DOCTOR') || h.action?.includes('MEDICAL');
        }),
        assignment: caseData.assignment || {
            role: 'CONSULTANT',
            status: 'ASSIGNED',
            notes: null,
            assignedAt: new Date(),
        },
        unifiedTimeline: caseData.unifiedTimeline || [],
        hospitalAssignmentStatus: caseData.hospitalAssignmentStatus || 'PENDING',
        hospitalMedicalInfo: {
            opinion: caseData.hospitalMedicalInfo?.opinion || null,
            plan: caseData.hospitalMedicalInfo?.plan || null,
        },
        referenceNumber: caseData.referenceNumber,
        createdAt: caseData.createdAt,
        updatedAt: caseData.updatedAt,
    };
}

/**
 * Sanitize case list for doctor dashboard
 * Returns minimal case information for list view
 */
export function sanitizeCaseListForDoctor(cases: any[]): any[] {
    return cases.map(c => ({
        id: c.id || c.assignmentId,
        assignmentId: c.assignmentId,
        treatmentType: c.treatmentType,
        status: c.status,
        patient: {
            name: c.patient?.name || 'Unknown Patient',
            country: c.patient?.country || null,
        },
        assignment: {
            role: c.role || 'CONSULTANT',
            status: c.assignmentStatus || 'ASSIGNED',
            assignedAt: c.assignedAt || c.createdAt,
        },
        // Remove all other fields (quotes, payments, travel, etc.)
    }));
}

/**
 * Check if a field should be visible to doctors
 */
export function isFieldVisibleToDoctor(fieldName: string): boolean {
    const allowedFields = [
        'id',
        'status',
        'treatmentType',
        'medicalInfo',
        'patient',
        'documents',
        'files',
        'messages',
        'history',
        'assignment',
        'referenceNumber',
        'createdAt',
        'updatedAt',
        'isConsultationPaid',
        'hospitalAssignmentStatus',
        'hospitalMedicalInfo',
    ];

    const forbiddenFields = [
        'quotes',
        'payments',
        'travel',
        'travelPlan',
        'travelCoordination',
        'pricing',
        'cost',
        'price',
        'amount',
        'revenue',
        'financial',
        'commercial',
        'quote',
        'hospitalAssignments', // May contain pricing
    ];

    const lowerField = fieldName.toLowerCase();
    
    // Check forbidden fields first
    if (forbiddenFields.some(ff => lowerField.includes(ff))) {
        return false;
    }

    // Check allowed fields
    return allowedFields.includes(fieldName) || allowedFields.some(af => lowerField.includes(af));
}

