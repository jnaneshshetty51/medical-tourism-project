import styles from './StatCard.module.css';

interface StatCardProps {
    title: string;
    value: string | number;
    icon?: string;
    iconColor?: 'primary' | 'success' | 'warning' | 'info' | 'admin' | 'hospital' | 'patient' | 'doctor';
    trend?: {
        value: string;
        direction: 'up' | 'down';
    };
    footer?: string;
    onClick?: () => void;
    clickable?: boolean;
}

export default function StatCard({
    title,
    value,
    icon,
    iconColor = 'primary',
    trend,
    footer,
    onClick,
    clickable = false,
}: StatCardProps) {
    const handleClick = () => {
        if (clickable && onClick) {
            onClick();
        }
    };

    return (
        <div
            className={`${styles.statCard} ${clickable ? styles.clickable : ''}`}
            onClick={handleClick}
            role={clickable ? 'button' : undefined}
            tabIndex={clickable ? 0 : undefined}
            onKeyDown={(e) => {
                if (clickable && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    handleClick();
                }
            }}
        >
            <div className={styles.statCardHeader}>
                <div className={styles.statCardTitle}>{title}</div>
                {icon && (
                    <div className={`${styles.statCardIcon} ${styles[iconColor]}`}>
                        {icon}
                    </div>
                )}
            </div>

            <div className={styles.statCardValue}>{value}</div>

            {(trend || footer) && (
                <div className={styles.statCardFooter}>
                    {trend && (
                        <span className={`${styles.statCardTrend} ${styles[trend.direction]}`}>
                            {trend.direction === 'up' ? '↑' : '↓'} {trend.value}
                        </span>
                    )}
                    {footer && <span>{footer}</span>}
                </div>
            )}
            {clickable && (
                <div className={styles.clickHint}>
                    Click to view details →
                </div>
            )}
        </div>
    );
}
