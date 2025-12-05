'use client';
import styles from './StatCard.module.css';
import { ReactNode } from 'react';

interface StatCardProps {
    icon: ReactNode;
    label: string;
    value: string | number;
}

export default function StatCard({ icon, label, value }: StatCardProps) {
    return (
        <div className={styles.card}>
            <div className={styles.icon}>{icon}</div>
            <div className={styles.content}>
                <p className={styles.label}>{label}</p>
                <p className={styles.value}>{value}</p>
            </div>
        </div>
    );
}
