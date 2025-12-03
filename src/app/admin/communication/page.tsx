'use client';

import { useState, useEffect } from 'react';
import { CampaignManager } from '@/components/communication/CampaignManager';
import { Mail, Send, Users, Eye, TrendingUp, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import styles from './communication.module.css';

interface Campaign {
    id: string;
    name: string;
    subject: string;
    targetRole: string;
    status: string;
    sentAt: string | null;
    logs: any[];
}

export default function CommunicationPage() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCampaigns();
    }, []);

    const fetchCampaigns = async () => {
        try {
            const res = await fetch('/api/communication/campaigns');
            if (res.ok) {
                const data = await res.json();
                setCampaigns(data.campaigns || []);
            }
        } catch (error) {
            console.error('Error fetching campaigns:', error);
        } finally {
            setLoading(false);
        }
    };

    // Calculate stats
    const totalCampaigns = campaigns.length;
    const sentCampaigns = campaigns.filter(c => c.status === 'SENT').length;
    const draftCampaigns = campaigns.filter(c => c.status === 'DRAFT').length;
    const totalRecipients = campaigns.reduce((sum, c) => {
        return sum + (c.logs?.length || 0);
    }, 0);

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <Mail className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>Communication Center</h1>
                            <p className={styles.headerSubtitle}>Manage email campaigns and automated notifications</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'rgba(17, 118, 110, 0.1)' }}>
                        <Mail className={styles.statIconSvg} style={{ color: 'var(--premium-primary)' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Campaigns</p>
                        <h3 className={styles.statValue}>{totalCampaigns}</h3>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                        <Send className={styles.statIconSvg} style={{ color: '#10b981' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Sent</p>
                        <h3 className={styles.statValue}>{sentCampaigns}</h3>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                        <Clock className={styles.statIconSvg} style={{ color: '#f59e0b' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Drafts</p>
                        <h3 className={styles.statValue}>{draftCampaigns}</h3>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                        <Users className={styles.statIconSvg} style={{ color: '#3b82f6' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Recipients</p>
                        <h3 className={styles.statValue}>{totalRecipients}</h3>
                    </div>
                </div>
            </div>

            {/* Campaign Manager */}
            <div className={styles.contentCard}>
                <CampaignManager />
            </div>
        </div>
    );
}
