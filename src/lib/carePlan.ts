import { addDays, formatISO } from 'date-fns';

export interface TimelineStep {
    id: string;
    title: string;
    description: string;
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
    scheduledDate?: string;
    duration?: string;
    notes?: string;
}

export interface ChecklistItem {
    id: string;
    label: string;
    description?: string;
    completed: boolean;
}

export interface AdmissionGuide {
    overview: string;
    contact: {
        title: string;
        value: string;
    }[];
    arrivalSteps: ChecklistItem[];
    documents: string[];
}

export interface PostTreatmentCare {
    phases: {
        title: string;
        details: string[];
    }[];
    diet: string[];
    activity: string[];
    warningSigns: string[];
}

export interface FollowUpItem {
    id: string;
    title: string;
    type: 'IN_PERSON' | 'TELECONSULT';
    date: string;
    doctor?: string;
    status: 'SCHEDULED' | 'COMPLETED' | 'MISSED';
    notes?: string;
    videoLink?: string;
}

export interface Medication {
    id: string;
    name: string;
    dosage: string;
    frequency: string;
    startDate: string;
    endDate?: string;
    taken?: boolean;
    notes?: string;
}

export interface RecoveryProgressData {
    overallProgress: number;
    milestones: {
        id: string;
        label: string;
        description: string;
        targetDate: string;
        completed: boolean;
    }[];
}

export interface DischargeSummary {
    summary: string;
    documents: {
        name: string;
        url: string;
    }[];
    instructions: string[];
}

export interface TestResult {
    id: string;
    name: string;
    status: 'PENDING' | 'AVAILABLE';
    date?: string;
    url?: string;
    notes?: string;
}

export interface CarePlanData {
    treatmentTimeline: TimelineStep[];
    preTreatmentChecklist: ChecklistItem[];
    admissionGuide: AdmissionGuide;
    postTreatmentCare: PostTreatmentCare;
    followUpSchedule: FollowUpItem[];
    medicationPlan: Medication[];
    recoveryProgress: RecoveryProgressData;
    dischargeSummary: DischargeSummary;
    testResults: TestResult[];
}

interface CaseCarePlanSource {
    treatmentTimeline?: string | null;
    preTreatmentChecklist?: string | null;
    admissionGuide?: string | null;
    postTreatmentCare?: string | null;
    followUpSchedule?: string | null;
    medicationPlan?: string | null;
    recoveryProgress?: string | null;
    dischargeSummary?: string | null;
    testResults?: string | null;
    treatmentType?: string | null;
    destinationCity?: string | null;
    createdAt?: string;
}

const parseJSON = <T,>(value: string | null | undefined, fallback: T): T => {
    if (!value) return fallback;
    try {
        return JSON.parse(value) as T;
    } catch (error) {
        console.warn('Failed to parse care plan JSON', error);
        return fallback;
    }
};

const isoDate = (date: Date) => formatISO(date);

export const buildDefaultCarePlan = (caseData: CaseCarePlanSource): CarePlanData => {
    const baseDate = caseData.createdAt ? new Date(caseData.createdAt) : new Date();
    const treatmentName = caseData.treatmentType || 'Your Treatment Plan';
    const destination = caseData.destinationCity || 'Partner Hospital';

    const defaultTimeline: TimelineStep[] = [
        {
            id: 'case-review',
            title: 'Medical Review & Planning',
            description: `Our specialist panel reviews your records to finalize the plan for ${treatmentName}.`,
            status: 'COMPLETED',
            scheduledDate: isoDate(baseDate),
        },
        {
            id: 'teleconsult',
            title: 'Pre-treatment Teleconsultation',
            description: 'Virtual consultation to clarify doubts and confirm travel dates.',
            status: 'IN_PROGRESS',
            scheduledDate: isoDate(addDays(baseDate, 2)),
        },
        {
            id: 'arrival',
            title: `Arrival in ${destination}`,
            description: 'Airport pickup and hotel/hospital drop with patient relations officer.',
            status: 'PENDING',
            scheduledDate: isoDate(addDays(baseDate, 5)),
        },
        {
            id: 'admission',
            title: 'Hospital Admission & Investigations',
            description: 'Complete admission formalities and undergo pre-op investigations.',
            status: 'PENDING',
            scheduledDate: isoDate(addDays(baseDate, 6)),
        },
        {
            id: 'procedure',
            title: 'Procedure / Surgery Day',
            description: 'Lead consultant performs the planned procedure with anesthesiology team.',
            status: 'PENDING',
            scheduledDate: isoDate(addDays(baseDate, 7)),
        },
        {
            id: 'icu',
            title: 'ICU + Initial Recovery',
            description: 'Monitoring in ICU/high-dependency unit followed by ward transfer.',
            status: 'PENDING',
            scheduledDate: isoDate(addDays(baseDate, 8)),
        },
        {
            id: 'rehab',
            title: 'Rehabilitation & Discharge',
            description: 'Physiotherapy, discharge counselling, medication briefing.',
            status: 'PENDING',
            scheduledDate: isoDate(addDays(baseDate, 10)),
        },
        {
            id: 'followup',
            title: 'Follow-up & Remote Monitoring',
            description: 'Teleconsultation with surgeon and remote vitals monitoring.',
            status: 'PENDING',
            scheduledDate: isoDate(addDays(baseDate, 20)),
        },
    ];

    const defaultChecklist: ChecklistItem[] = [
        {
            id: 'passport',
            label: 'Passport & Visa',
            description: 'Ensure passport validity of 6+ months and print medical visa approval.',
            completed: false,
        },
        {
            id: 'reports',
            label: 'Medical Reports',
            description: 'Upload latest scans, lab reports, prescriptions.',
            completed: false,
        },
        {
            id: 'medication',
            label: 'Medication List',
            description: 'List of current medications with dosages.',
            completed: false,
        },
        {
            id: 'insurance',
            label: 'Insurance / Funding',
            description: 'Approval letters, funding arrangements, or cash confirmation.',
            completed: false,
        },
        {
            id: 'travel',
            label: 'Travel & Stay',
            description: 'Confirm flights and accommodation as per itinerary.',
            completed: false,
        },
    ];

    const defaultAdmissionGuide: AdmissionGuide = {
        overview: `Our patient relations desk at ${destination} will guide you through admission in less than 20 minutes.`,
        contact: [
            { title: 'Admission Helpdesk', value: '+91 8660025993' },
            { title: 'Patient Relations Lead', value: 'care@astraveda.io' },
        ],
        arrivalSteps: [
            { id: 'arrival', label: 'Arrive 2 hours before admission time', completed: false },
            { id: 'documents', label: 'Keep passport & medical visa ready', completed: false },
            { id: 'billing', label: 'Verify estimate & deposit with billing desk', completed: false },
            { id: 'consent', label: 'Sign consent + anesthesia forms', completed: false },
        ],
        documents: [
            'Passport & Visa copies',
            'Recent medical reports & imaging',
            'Allergy / medication list',
            'Insurance / funding letters (if applicable)',
        ],
    };

    const defaultPostCare: PostTreatmentCare = {
        phases: [
            {
                title: 'Hospital Stay (Day 0-3)',
                details: [
                    'Hourly vitals monitoring',
                    'Pain management as per protocol',
                    'Begin spirometer/breathing exercises',
                ],
            },
            {
                title: 'Step-down Recovery (Day 4-7)',
                details: [
                    'Physiotherapy twice daily',
                    'Wound dressing every 48 hours',
                    'Gradual mobilisation with support',
                ],
            },
            {
                title: 'Home / Hotel Recovery (Day 8-21)',
                details: [
                    'Continue medications as advised',
                    'Weekly teleconsult with surgeon',
                    'Watch for warning signs and update care team',
                ],
            },
        ],
        diet: [
            'High-protein diet with hydration 2.5L/day',
            'Limit caffeine, avoid alcohol for 4 weeks',
            'Follow nutritionist meal plan shared on discharge',
        ],
        activity: [
            'Short walks every 3 hours (daytime)',
            'No heavy lifting (>5kg) for 6 weeks',
            'Resume desk work after surgeon clearance',
        ],
        warningSigns: [
            'Persistent fever >38°C',
            'Uncontrolled pain or swelling',
            'Breathing difficulty / chest pain',
            'Abnormal wound discharge',
        ],
    };

    const defaultFollowUps: FollowUpItem[] = [
        {
            id: 'day3',
            title: 'Day 3 Dressing Review',
            type: 'IN_PERSON',
            date: isoDate(addDays(baseDate, 3)),
            doctor: 'Duty Surgeon',
            status: 'SCHEDULED',
        },
        {
            id: 'tele7',
            title: 'Day 7 Teleconsult',
            type: 'TELECONSULT',
            date: isoDate(addDays(baseDate, 7)),
            doctor: 'Lead Surgeon',
            status: 'SCHEDULED',
            videoLink: 'https://meet.google.com/astraveda-followup',
        },
        {
            id: 'day21',
            title: 'Day 21 Follow-up',
            type: 'TELECONSULT',
            date: isoDate(addDays(baseDate, 21)),
            doctor: 'Lead Surgeon',
            status: 'SCHEDULED',
            videoLink: 'https://meet.google.com/astraveda-review',
        },
    ];

    const defaultMedication: Medication[] = [
        {
            id: 'med1',
            name: 'Antibiotic',
            dosage: '500mg',
            frequency: 'Twice daily',
            startDate: isoDate(addDays(baseDate, 1)),
            endDate: isoDate(addDays(baseDate, 8)),
            taken: false,
            notes: 'Complete the full course even if you feel better.',
        },
        {
            id: 'med2',
            name: 'Pain Management',
            dosage: '50mg',
            frequency: 'As needed (max 3/day)',
            startDate: isoDate(addDays(baseDate, 1)),
            endDate: isoDate(addDays(baseDate, 14)),
            taken: false,
        },
        {
            id: 'med3',
            name: 'Gastric Protection',
            dosage: '40mg',
            frequency: 'Once daily before breakfast',
            startDate: isoDate(addDays(baseDate, 1)),
            endDate: isoDate(addDays(baseDate, 21)),
            taken: false,
        },
    ];

    const defaultRecovery: RecoveryProgressData = {
        overallProgress: 10,
        milestones: [
            {
                id: 'walk',
                label: 'Walk 100 meters unaided',
                description: 'Target by Day 5 post-procedure',
                targetDate: isoDate(addDays(baseDate, 5)),
                completed: false,
            },
            {
                id: 'stairs',
                label: 'Climb one flight of stairs',
                description: 'Achieve with physiotherapist supervision',
                targetDate: isoDate(addDays(baseDate, 10)),
                completed: false,
            },
            {
                id: 'return-work',
                label: 'Resume light work',
                description: 'Remote/desk work with frequent breaks',
                targetDate: isoDate(addDays(baseDate, 21)),
                completed: false,
            },
        ],
    };

    const defaultDischarge: DischargeSummary = {
        summary: `Detailed discharge summary, operative notes, and medication plan for ${treatmentName} at ${destination}.`,
        documents: [
            { name: 'Discharge Summary.pdf', url: '/documents/sample-discharge.pdf' },
            { name: 'Physiotherapy Protocol.pdf', url: '/documents/sample-physio.pdf' },
        ],
        instructions: [
            'Carry discharge papers during travel',
            'Share summary with local physician',
            'Book follow-up teleconsultations from patient portal',
        ],
    };

    const defaultTests: TestResult[] = [
        {
            id: 'cbc',
            name: 'CBC & Basic Panel',
            status: 'AVAILABLE',
            date: isoDate(addDays(baseDate, 1)),
            url: '/documents/sample-lab-report.pdf',
            notes: 'Review by anesthesiology cleared.',
        },
        {
            id: 'culture',
            name: 'Culture & Sensitivity',
            status: 'PENDING',
            date: isoDate(addDays(baseDate, 4)),
            notes: 'Report expected 72 hours post collection.',
        },
    ];

    return {
        treatmentTimeline: parseJSON(caseData.treatmentTimeline, defaultTimeline),
        preTreatmentChecklist: parseJSON(caseData.preTreatmentChecklist, defaultChecklist),
        admissionGuide: parseJSON(caseData.admissionGuide, defaultAdmissionGuide),
        postTreatmentCare: parseJSON(caseData.postTreatmentCare, defaultPostCare),
        followUpSchedule: parseJSON(caseData.followUpSchedule, defaultFollowUps),
        medicationPlan: parseJSON(caseData.medicationPlan, defaultMedication),
        recoveryProgress: parseJSON(caseData.recoveryProgress, defaultRecovery),
        dischargeSummary: parseJSON(caseData.dischargeSummary, defaultDischarge),
        testResults: parseJSON(caseData.testResults, defaultTests),
    };
};

