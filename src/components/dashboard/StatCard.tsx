import styles from './StatCard.module.css';

interface StatCardProps {
    title: string;
    value: string | number;
    icon?: string;
    iconColor?: 'primary' | 'success' | 'warning' | 'info';
    trend?: {
        value: string;
        direction: 'up' | 'down';
    };
    footer?: string;
}

export default function StatCard({
    title,
    value,
    icon,
    iconColor = 'primary',
    trend,
    footer
}: StatCardProps) {
    return (
        <div className={styles.statCard}>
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
        </div>
    );
}
