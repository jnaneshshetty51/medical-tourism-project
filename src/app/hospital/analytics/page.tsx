'use client';

import { LayoutDashboard, Users, Briefcase, FileText, UserCog, Calendar, FolderOpen, DollarSign, BarChart3, Settings, TrendingUp, Activity } from 'lucide-react';
import { DashboardLayout, NavItem } from '@/components/layouts';
import styles from './page.module.css';

const hospitalNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/hospital/dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'leads', label: 'Leads', href: '/hospital/leads', icon: <Users size={18} /> },
    { id: 'cases', label: 'Cases', href: '/hospital/cases', icon: <Briefcase size={18} /> },
    { id: 'quotes', label: 'Quotes', href: '/hospital/quotes', icon: <FileText size={18} /> },
    { id: 'doctors', label: 'Doctors', href: '/hospital/doctors', icon: <UserCog size={18} /> },
    { id: 'schedule', label: 'Schedule', href: '/hospital/schedule', icon: <Calendar size={18} /> },
    { id: 'documents', label: 'Documents', href: '/hospital/documents', icon: <FolderOpen size={18} /> },
    { id: 'finance', label: 'Finance', href: '/hospital/finance', icon: <DollarSign size={18} /> },
    { id: 'analytics', label: 'Analytics', href: '/hospital/analytics', icon: <BarChart3 size={18} /> },
    { id: 'settings', label: 'Settings', href: '/hospital/settings', icon: <Settings size={18} /> },
];

const MOCK_METRICS = {
    leadConversion: 32,
    quoteAcceptance: 45,
    avgResponseTime: '4.2h',
    avgCaseDuration: '12 days',
    patientSatisfaction: 4.7,
    revenueTrend: [120, 145, 132, 178, 165, 189, 210, 198, 225, 240, 255, 280],
};

const MOCK_TOP_TREATMENTS = [
    { name: 'Orthopedic Surgery', cases: 28, revenue: 2400000 },
    { name: 'Cardiac Surgery', cases: 15, revenue: 1800000 },
    { name: 'IVF Treatment', cases: 22, revenue: 880000 },
    { name: 'Dental Implants', cases: 35, revenue: 630000 },
    { name: 'Bariatric Surgery', cases: 12, revenue: 720000 },
];

const MOCK_SOURCE_DATA = [
    { source: 'Website', leads: 45, conversions: 12 },
    { source: 'Referrals', leads: 28, conversions: 15 },
    { source: 'Google Ads', leads: 32, conversions: 8 },
    { source: 'Facebook', leads: 18, conversions: 5 },
    { source: 'Partners', leads: 15, conversions: 7 },
];

export default function HospitalAnalyticsPage() {
    const maxRevenue = Math.max(...MOCK_METRICS.revenueTrend);
    const formatCurrency = (amount: number) => `₹${(amount / 100000).toFixed(1)}L`;

    return (
        <DashboardLayout role="hospital" navItems={hospitalNavItems} title="Analytics">
            <div className={styles.container}>
                <div className={styles.header}>
                    <div><h2>Analytics Dashboard</h2><p>Performance insights and trends</p></div>
                </div>

                {/* KPI Cards */}
                <div className={styles.kpiGrid}>
                    <div className={styles.kpiCard}>
                        <div className={styles.kpiIcon}><TrendingUp size={24} /></div>
                        <div className={styles.kpiContent}>
                            <span className={styles.kpiValue}>{MOCK_METRICS.leadConversion}%</span>
                            <span className={styles.kpiLabel}>Lead Conversion</span>
                        </div>
                    </div>
                    <div className={styles.kpiCard}>
                        <div className={styles.kpiIcon}><Activity size={24} /></div>
                        <div className={styles.kpiContent}>
                            <span className={styles.kpiValue}>{MOCK_METRICS.quoteAcceptance}%</span>
                            <span className={styles.kpiLabel}>Quote Acceptance</span>
                        </div>
                    </div>
                    <div className={styles.kpiCard}>
                        <div className={styles.kpiContent}>
                            <span className={styles.kpiValue}>{MOCK_METRICS.avgResponseTime}</span>
                            <span className={styles.kpiLabel}>Avg Response Time</span>
                        </div>
                    </div>
                    <div className={styles.kpiCard}>
                        <div className={styles.kpiContent}>
                            <span className={styles.kpiValue}>{MOCK_METRICS.avgCaseDuration}</span>
                            <span className={styles.kpiLabel}>Avg Case Duration</span>
                        </div>
                    </div>
                    <div className={styles.kpiCard}>
                        <div className={styles.kpiContent}>
                            <span className={styles.kpiValue}>⭐ {MOCK_METRICS.patientSatisfaction}</span>
                            <span className={styles.kpiLabel}>Patient Satisfaction</span>
                        </div>
                    </div>
                </div>

                {/* Charts Row */}
                <div className={styles.chartsRow}>
                    {/* Revenue Trend */}
                    <div className={styles.chartCard}>
                        <h3>Revenue Trend (Last 12 Months)</h3>
                        <div className={styles.barChart}>
                            {MOCK_METRICS.revenueTrend.map((value, idx) => (
                                <div key={idx} className={styles.barWrapper}>
                                    <div className={styles.bar} style={{ height: `${(value / maxRevenue) * 100}%` }} title={`₹${value}L`} />
                                    <span className={styles.barLabel}>{['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][idx]}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Lead Sources */}
                    <div className={styles.chartCard}>
                        <h3>Lead Sources Performance</h3>
                        <div className={styles.sourceList}>
                            {MOCK_SOURCE_DATA.map((s, idx) => (
                                <div key={idx} className={styles.sourceItem}>
                                    <span className={styles.sourceName}>{s.source}</span>
                                    <div className={styles.sourceBar}>
                                        <div className={styles.sourceLeads} style={{ width: `${(s.leads / 50) * 100}%` }} />
                                        <div className={styles.sourceConversions} style={{ width: `${(s.conversions / 50) * 100}%` }} />
                                    </div>
                                    <span className={styles.sourceValue}>{s.conversions}/{s.leads}</span>
                                </div>
                            ))}
                        </div>
                        <div className={styles.legendRow}>
                            <span className={styles.legendLeads}>■ Leads</span>
                            <span className={styles.legendConversions}>■ Conversions</span>
                        </div>
                    </div>
                </div>

                {/* Top Treatments */}
                <div className={styles.tableCard}>
                    <h3>Top Treatments by Revenue</h3>
                    <table className={styles.table}>
                        <thead><tr><th>Treatment</th><th>Cases</th><th>Revenue</th><th>Share</th></tr></thead>
                        <tbody>
                            {MOCK_TOP_TREATMENTS.map((t, idx) => {
                                const totalRev = MOCK_TOP_TREATMENTS.reduce((sum, x) => sum + x.revenue, 0);
                                const share = ((t.revenue / totalRev) * 100).toFixed(1);
                                return (
                                    <tr key={idx}>
                                        <td className={styles.treatmentCell}>{t.name}</td>
                                        <td>{t.cases}</td>
                                        <td>{formatCurrency(t.revenue)}</td>
                                        <td>
                                            <div className={styles.shareBar}>
                                                <div className={styles.shareFill} style={{ width: `${share}%` }} />
                                                <span>{share}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
}
