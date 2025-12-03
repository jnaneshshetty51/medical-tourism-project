'use client';

import { DollarSign, CreditCard, RefreshCw } from 'lucide-react';
import styles from './FinanceStats.module.css';

interface StatsProps {
    totalRevenue: number;
    pendingPayments: number;
    totalRefunds: number;
}

export function FinanceStats({ totalRevenue, pendingPayments, totalRefunds }: StatsProps) {
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <div className={styles.statsGrid}>
            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                    <DollarSign className={styles.statIconSvg} style={{ color: '#10b981' }} />
                </div>
                <div className={styles.statContent}>
                    <p className={styles.statLabel}>Total Revenue</p>
                    <h3 className={styles.statValue}>{formatCurrency(totalRevenue)}</h3>
                </div>
            </div>

            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                    <CreditCard className={styles.statIconSvg} style={{ color: '#f59e0b' }} />
                </div>
                <div className={styles.statContent}>
                    <p className={styles.statLabel}>Pending Payments</p>
                    <h3 className={styles.statValue}>{formatCurrency(pendingPayments)}</h3>
                </div>
            </div>

            <div className={styles.statCard}>
                <div className={styles.statIcon} style={{ background: 'rgba(239, 68, 68, 0.1)' }}>
                    <RefreshCw className={styles.statIconSvg} style={{ color: '#ef4444' }} />
                </div>
                <div className={styles.statContent}>
                    <p className={styles.statLabel}>Total Refunds</p>
                    <h3 className={styles.statValue}>{formatCurrency(totalRefunds)}</h3>
                </div>
            </div>
        </div>
    );
}
