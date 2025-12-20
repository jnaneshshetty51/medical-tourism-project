import styles from './StatusBadge.module.css';
import { UnifiedStatus, STATUS_METADATA } from '@/lib/case-status';

interface StatusBadgeProps {
    status: string | UnifiedStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
    const metadata = STATUS_METADATA[status as UnifiedStatus];

    // Fallback for legacy statuses or unknown
    if (!metadata) {
        const normalizedLegacy = status.toLowerCase().replace(/_/g, '_');
        return (
            <span className={`${styles.statusBadge} ${styles[normalizedLegacy] || styles.default}`}>
                {status.replace(/_/g, ' ')}
            </span>
        );
    }

    return (
        <span className={`${styles.statusBadge} ${styles[metadata.variant]}`}>
            {metadata.icon && <span className="mr-1">{metadata.icon}</span>}
            {metadata.label}
        </span>
    );
}
