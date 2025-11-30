'use client';

import { useState } from 'react';
import FinancialAnalytics from '@/components/finance/FinancialAnalytics';
import { FinanceStats } from '@/components/finance/FinanceStats';
import { TransactionTable } from '@/components/finance/TransactionTable';
import styles from './finance.module.css';

export default function FinancePage() {
    const [activeTab, setActiveTab] = useState<'overview' | 'analytics'>('overview');

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1>Finance Dashboard</h1>
                    <p>Manage payments, track revenue, and analyze financial performance</p>
                </div>
            </div>

            {/* Tabs */}
            <div className={styles.tabs}>
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`${styles.tab} ${activeTab === 'overview' ? styles.active : ''}`}
                >
                    Overview
                </button>
                <button
                    onClick={() => setActiveTab('analytics')}
                    className={`${styles.tab} ${activeTab === 'analytics' ? styles.active : ''}`}
                >
                    Financial Analytics
                </button>
            </div>

            {/* Content */}
            <div className={styles.content}>
                {activeTab === 'overview' && (
                    <div>
                        <p className={styles.note}>
                            Note: Overview tab content (FinanceStats and TransactionTable) should be loaded from server
                            component. This is a placeholder.
                        </p>
                    </div>
                )}
                {activeTab === 'analytics' && <FinancialAnalytics />}
            </div>
        </div>
    );
}
