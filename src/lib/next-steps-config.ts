import { UnifiedStatus } from './case-status';

interface NextStepsButton {
    label: string;
    href?: string;
    scrollTo?: string;
    variant: 'primary' | 'secondary';
}

export interface NextStepsConfig {
    actions: string[];
    waiting: string;
    buttons: NextStepsButton[];
    tip?: string;
}

export const NEXT_STEPS_CONFIG: Record<UnifiedStatus, NextStepsConfig> = {
    NEW: {
        actions: [
            'Upload any medical records you have',
            'Complete your profile if needed',
        ],
        waiting: 'Admin review (usually within 24 hours)',
        buttons: [
            { label: 'Upload Documents', scrollTo: 'documents', variant: 'primary' },
        ],
        tip: 'Having your medical records ready speeds up the process',
    },

    UNDER_REVIEW: {
        actions: [
            'Your case is being reviewed by our team',
            'We will assign hospitals soon',
        ],
        waiting: 'Admin is assigning suitable hospitals',
        buttons: [],
        tip: 'We typically assign hospitals within 1-2 business days',
    },

    HOSPITAL_RESPONDED: {
        actions: [
            'Review all received quotes carefully',
            'Compare prices, facilities, and inclusions',
            'Accept the quote that best suits your needs',
        ],
        waiting: 'Your decision on quote acceptance',
        buttons: [
            { label: 'Review Quotes', scrollTo: 'quotes', variant: 'primary' },
            { label: 'Compare Options', href: '/patient/quotes/compare', variant: 'secondary' },
        ],
        tip: 'Most patients take 2-3 days to review quotes. Take your time!',
    },

    DOCTOR_CONFIRMED: {
        actions: [
            'Review the medical opinion from the doctor',
            'Accept the quote if you are satisfied',
            'Ask questions if you need clarification',
        ],
        waiting: 'Your acceptance of the quote',
        buttons: [
            { label: 'View Medical Opinion', scrollTo: 'opinions', variant: 'primary' },
            { label: 'Review Quote', scrollTo: 'quotes', variant: 'secondary' },
        ],
        tip: 'Doctor confirmation means treatment can begin once you accept',
    },

    PATIENT_ACCEPTED: {
        actions: [
            'Complete payment to confirm your booking',
            'Choose from available payment methods',
            'Payment confirmation is instant',
        ],
        waiting: 'Payment to be completed',
        buttons: [
            { label: 'Make Payment', scrollTo: 'payment', variant: 'primary' },
        ],
        tip: 'All payments are secure and processed immediately',
    },

    PAID: {
        actions: [
            'Book your travel arrangements if needed',
            'Review the pre-treatment checklist',
            'Prepare required documents',
        ],
        waiting: 'Treatment date to be scheduled',
        buttons: [
            { label: 'View Checklist', scrollTo: 'care-plan', variant: 'primary' },
        ],
        tip: 'The hospital will contact you to schedule your treatment',
    },

    TRAVEL_BOOKED: {
        actions: [
            'Review the hospital admission guide',
            'Complete all items on pre-treatment checklist',
            'Pack necessary items and documents',
        ],
        waiting: 'Your arrival at the hospital',
        buttons: [
            { label: 'View Admission Guide', scrollTo: 'care-plan', variant: 'primary' },
        ],
        tip: 'Arrive at the hospital 1 day before treatment if possible',
    },

    TREATMENT_IN_PROGRESS: {
        actions: [
            'Follow your medication plan as prescribed',
            'Track your recovery progress daily',
            'Attend all scheduled check-ups',
        ],
        waiting: 'Hospital is managing your treatment',
        buttons: [
            { label: 'View Care Plan', scrollTo: 'care-plan', variant: 'primary' },
        ],
        tip: 'Recovery time varies by procedure. Follow all doctor instructions',
    },

    COMPLETED: {
        actions: [
            'Share your feedback to help others',
            'Review your discharge summary',
            'Close your case when ready',
        ],
        waiting: 'Your feedback',
        buttons: [
            { label: 'Leave Review', href: '/patient/post-treatment', variant: 'primary' },
        ],
        tip: 'Your feedback helps us improve and assists future patients',
    },

    CLOSED: {
        actions: [
            'Your case is complete',
            'Download any documents you need',
            'Contact support if you have questions',
        ],
        waiting: 'None - case is finalized',
        buttons: [
            { label: 'View Summary', scrollTo: 'summary', variant: 'secondary' },
        ],
        tip: 'Thank you for choosing AstraVeda for your medical journey!',
    },
};

/**
 * Get next steps configuration for a given status
 */
export function getNextSteps(status: UnifiedStatus): NextStepsConfig {
    return NEXT_STEPS_CONFIG[status] || NEXT_STEPS_CONFIG.NEW;
}
