'use client';

import { useState } from 'react';
import OperationalMetrics from '@/components/operations/OperationalMetrics';
import IntegrationStatus from '@/components/operations/IntegrationStatus';
import styles from './operations.module.css';

export default function OperationsPage() {
    const [activeTab, setActiveTab] = useState<'metrics' | 'integrations'>('metrics');

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Operations Dashboard</h1>
                <p>Monitor operational metrics and system integrations</p>
            </div>

            {/* Tabs */}
            <div className={styles.tabs}>
                <button
                    onClick={() => setActiveTab('metrics')}
                    className={`${styles.tab} ${activeTab === 'metrics' ? styles.active : ''}`}
                >
                    Operational Metrics
                </button>
                <button
                    onClick={() => setActiveTab('integrations')}
                    className={`${styles.tab} ${activeTab === 'integrations' ? styles.active : ''}`}
                >
                    Integration Status
                </button>
            </div>

            {/* Content */}
            <div className={styles.content}>
                {activeTab === 'metrics' && <OperationalMetrics />}
                {activeTab === 'integrations' && <IntegrationStatus />}
            </div>
        </div>
    );
}

