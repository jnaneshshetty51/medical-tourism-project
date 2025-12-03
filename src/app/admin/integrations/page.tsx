'use client';

import { IntegrationCard } from '@/components/integrations/IntegrationCard';
import { Plug, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import styles from './integrations.module.css';

export default function IntegrationsPage() {
    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <Plug className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>Integrations</h1>
                            <p className={styles.headerSubtitle}>Connect with external tools and services</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Integration Cards */}
            <div className={styles.content}>
                <IntegrationCard />
            </div>
        </div>
    );
}
