'use client';

import { useState, useEffect } from 'react';
import { LeadCaptureForm } from '@/components/marketing/LeadCaptureForm';
import { ReferralDashboard } from '@/components/marketing/ReferralDashboard';
import { TrendingUp, Users, Target, Search, Filter, Download, Star, AlertCircle, CheckCircle2 } from 'lucide-react';
import styles from './marketing.module.css';

interface Lead {
    id: string;
    email: string;
    name: string;
    score: number;
    status: string;
    source: string;
    createdAt: string;
}

export default function MarketingPage() {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [filterSource, setFilterSource] = useState<string>('all');

    useEffect(() => {
        fetchLeads();
    }, []);

    const fetchLeads = async () => {
        try {
            const res = await fetch('/api/marketing/leads');
            if (res.ok) {
                const data = await res.json();
                setLeads(data.leads || []);
            }
        } catch (error) {
            console.error('Error fetching leads:', error);
        } finally {
            setLoading(false);
        }
    };

    // Calculate stats
    const totalLeads = leads.length;
    const highScoreLeads = leads.filter(l => l.score >= 20).length;
    const convertedLeads = leads.filter(l => l.status === 'CONVERTED').length;
    const avgScore = leads.length > 0 
        ? Math.round(leads.reduce((sum, l) => sum + l.score, 0) / leads.length)
        : 0;

    // Filter leads
    let filteredLeads = leads;
    if (searchTerm) {
        filteredLeads = filteredLeads.filter(l =>
            l.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            l.email.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    if (filterStatus !== 'all') {
        filteredLeads = filteredLeads.filter(l => l.status === filterStatus);
    }
    if (filterSource !== 'all') {
        filteredLeads = filteredLeads.filter(l => l.source === filterSource);
    }

    // Get unique sources
    const sources = Array.from(new Set(leads.map(l => l.source || 'Direct')));

    const exportLeads = () => {
        const csv = [
            ['Name', 'Email', 'Score', 'Status', 'Source', 'Date'].join(','),
            ...filteredLeads.map(l => [
                l.name || 'N/A',
                l.email,
                l.score,
                l.status,
                l.source || 'Direct',
                new Date(l.createdAt).toLocaleDateString()
            ].join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'leads.csv';
        a.click();
    };

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <TrendingUp className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>Marketing & Growth</h1>
                            <p className={styles.headerSubtitle}>Manage leads, referrals, and campaigns</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'rgba(17, 118, 110, 0.1)' }}>
                        <Users className={styles.statIconSvg} style={{ color: 'var(--premium-primary)' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Leads</p>
                        <h3 className={styles.statValue}>{totalLeads}</h3>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                        <Star className={styles.statIconSvg} style={{ color: '#10b981' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>High Score Leads</p>
                        <h3 className={styles.statValue}>{highScoreLeads}</h3>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'rgba(59, 130, 246, 0.1)' }}>
                        <CheckCircle2 className={styles.statIconSvg} style={{ color: '#3b82f6' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Converted</p>
                        <h3 className={styles.statValue}>{convertedLeads}</h3>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                        <Target className={styles.statIconSvg} style={{ color: '#f59e0b' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Average Score</p>
                        <h3 className={styles.statValue}>{avgScore}</h3>
                    </div>
                </div>
            </div>

            {/* Preview Sections */}
            <div className={styles.previewGrid}>
                <div className={styles.previewCard}>
                    <div className={styles.previewHeader}>
                        <h2 className={styles.previewTitle}>Referral Program</h2>
                    </div>
                    <div className={styles.previewContent}>
                        <ReferralDashboard />
                    </div>
                </div>

                <div className={styles.previewCard}>
                    <div className={styles.previewHeader}>
                        <h2 className={styles.previewTitle}>Lead Capture Form</h2>
                    </div>
                    <div className={styles.previewContent}>
                        <LeadCaptureForm source="admin_preview" />
                    </div>
                </div>
            </div>

            {/* Leads Table */}
            <div className={styles.tableCard}>
                <div className={styles.tableHeader}>
                    <h3 className={styles.tableTitle}>Recent Leads</h3>
                    <div className={styles.tableActions}>
                        <div className={styles.searchBox}>
                            <Search className={styles.searchIcon} />
                            <input
                                type="text"
                                placeholder="Search leads..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className={styles.searchInput}
                            />
                        </div>
                        <div className={styles.filters}>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className={styles.filterSelect}
                            >
                                <option value="all">All Status</option>
                                <option value="NEW">New</option>
                                <option value="CONTACTED">Contacted</option>
                                <option value="CONVERTED">Converted</option>
                                <option value="LOST">Lost</option>
                            </select>
                            <select
                                value={filterSource}
                                onChange={(e) => setFilterSource(e.target.value)}
                                className={styles.filterSelect}
                            >
                                <option value="all">All Sources</option>
                                {sources.map(source => (
                                    <option key={source} value={source}>{source}</option>
                                ))}
                            </select>
                        </div>
                        <button
                            onClick={exportLeads}
                            className={styles.exportBtn}
                        >
                            <Download className={styles.btnIcon} />
                            Export
                        </button>
                    </div>
                </div>
                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead className={styles.tableHead}>
                            <tr>
                                <th className={styles.tableHeaderCell}>Name</th>
                                <th className={styles.tableHeaderCell}>Email</th>
                                <th className={styles.tableHeaderCell}>Score</th>
                                <th className={styles.tableHeaderCell}>Source</th>
                                <th className={styles.tableHeaderCell}>Status</th>
                                <th className={styles.tableHeaderCell}>Date</th>
                            </tr>
                        </thead>
                        <tbody className={styles.tableBody}>
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className={styles.tableLoadingCell}>
                                        <div className={styles.loadingSpinner}></div>
                                        Loading leads...
                                    </td>
                                </tr>
                            ) : filteredLeads.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className={styles.tableEmptyCell}>
                                        <AlertCircle className={styles.emptyIcon} />
                                        No leads found matching your filters.
                                    </td>
                                </tr>
                            ) : (
                                filteredLeads.map((lead) => (
                                    <tr key={lead.id} className={styles.tableRow}>
                                        <td className={styles.tableCell}>
                                            <span className={styles.cellValue}>{lead.name || 'N/A'}</span>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <span className={styles.cellValue}>{lead.email}</span>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <span className={`${styles.scoreBadge} ${
                                                lead.score >= 20 ? styles.scoreHigh :
                                                lead.score >= 10 ? styles.scoreMedium :
                                                styles.scoreLow
                                            }`}>
                                                {lead.score}
                                            </span>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <span className={styles.sourceBadge}>{lead.source || 'Direct'}</span>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <span className={`${styles.statusBadge} ${
                                                lead.status === 'CONVERTED' ? styles.statusConverted :
                                                lead.status === 'CONTACTED' ? styles.statusContacted :
                                                lead.status === 'LOST' ? styles.statusLost :
                                                styles.statusNew
                                            }`}>
                                                {lead.status}
                                            </span>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <span className={styles.cellValue}>
                                                {new Date(lead.createdAt).toLocaleDateString()}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
