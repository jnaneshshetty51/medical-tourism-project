import styles from './StatusBadge.module.css';

type CaseStatus =
    | 'NEW'
    | 'REVIEW'
    | 'QUOTE_SHARED'
    | 'PATIENT_SELECTED'
    | 'PAYMENT_PENDING'
    | 'PAID'
    | 'TRAVEL_BOOKED'
    | 'ADMITTED'
    | 'DISCHARGED'
    | 'COMPLETED'
    | 'CLOSED';

interface StatusBadgeProps {
    status: string;
}

const statusLabels: Record<string, string> = {
    NEW: 'New',
    REVIEW: 'Under Review',
    QUOTE_SHARED: 'Quote Shared',
    PATIENT_SELECTED: 'Selected',
    PAYMENT_PENDING: 'Payment Pending',
    PAID: 'Paid',
    TRAVEL_BOOKED: 'Travel Booked',
    ADMITTED: 'Admitted',
    DISCHARGED: 'Discharged',
    COMPLETED: 'Completed',
    CLOSED: 'Closed',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
    const normalizedStatus = status.toLowerCase().replace(/_/g, '_');
    const label = statusLabels[status] || status;

    return (
        <span className={`${styles.statusBadge} ${styles[normalizedStatus]}`}>
            {label}
        </span>
    );
}
