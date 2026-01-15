'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    LayoutDashboard, Users, Briefcase, FileText, UserCog,
    Calendar, FolderOpen, DollarSign, BarChart3, Settings,
    Search, Plus
} from 'lucide-react';
import { DashboardLayout, NavItem } from '@/components/layouts';
import styles from './page.module.css';

const hospitalNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/hospital/dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'leads', label: 'Leads', href: '/hospital/leads', icon: <Users size={18} /> },
    { id: 'cases', label: 'Cases', href: '/hospital/cases', icon: <Briefcase size={18} /> },
    { id: 'quotes', label: 'Quotes', href: '/hospital/quotes', icon: <FileText size={18} />, badge: 5 },
    { id: 'doctors', label: 'Doctors', href: '/hospital/doctors', icon: <UserCog size={18} /> },
    { id: 'schedule', label: 'Schedule', href: '/hospital/schedule', icon: <Calendar size={18} /> },
    { id: 'documents', label: 'Documents', href: '/hospital/documents', icon: <FolderOpen size={18} /> },
    { id: 'finance', label: 'Finance', href: '/hospital/finance', icon: <DollarSign size={18} /> },
    { id: 'analytics', label: 'Analytics', href: '/hospital/analytics', icon: <BarChart3 size={18} /> },
    { id: 'settings', label: 'Settings', href: '/hospital/settings', icon: <Settings size={18} /> },
];

interface Quote {
    id: string;
    refNumber: string;
    patient: string;
    treatment: string;
    status: 'draft' | 'sent' | 'viewed' | 'accepted' | 'rejected' | 'expired';
    costMin: number;
    costMax: number;
    validUntil: string;
    createdAt: string;
}

const MOCK_QUOTES: Quote[] = [
    { id: '1', refNumber: 'Q-2026-001', patient: 'John Doe', treatment: 'Knee Replacement', status: 'sent', costMin: 750000, costMax: 900000, validUntil: '2026-01-20', createdAt: '2026-01-07' },
    { id: '2', refNumber: 'Q-2026-002', patient: 'Maria Smith', treatment: 'IVF Treatment', status: 'accepted', costMin: 300000, costMax: 400000, validUntil: '2026-01-15', createdAt: '2026-01-05' },
    { id: '3', refNumber: 'Q-2026-003', patient: 'Ahmed Khan', treatment: 'Cardiac Bypass', status: 'viewed', costMin: 1100000, costMax: 1400000, validUntil: '2026-01-18', createdAt: '2026-01-06' },
    { id: '4', refNumber: 'Q-2026-004', patient: 'Sarah Johnson', treatment: 'Hip Replacement', status: 'draft', costMin: 650000, costMax: 800000, validUntil: '2026-01-25', createdAt: '2026-01-07' },
    { id: '5', refNumber: 'Q-2025-098', patient: 'Michael Brown', treatment: 'Spine Surgery', status: 'expired', costMin: 850000, costMax: 1000000, validUntil: '2025-12-30', createdAt: '2025-12-20' },
    { id: '6', refNumber: 'Q-2026-005', patient: 'Emily Chen', treatment: 'Dental Implants', status: 'sent', costMin: 150000, costMax: 200000, validUntil: '2026-01-22', createdAt: '2026-01-07' },
    { id: '7', refNumber: 'Q-2025-095', patient: 'David Wilson', treatment: 'Cataract Surgery', status: 'rejected', costMin: 100000, costMax: 130000, validUntil: '2025-12-25', createdAt: '2025-12-15' },
    { id: '8', refNumber: 'Q-2026-006', patient: 'Lisa Anderson', treatment: 'Bariatric Surgery', status: 'sent', costMin: 500000, costMax: 600000, validUntil: '2026-01-21', createdAt: '2026-01-06' },
];

export default function HospitalQuotesPage() {
    const router = useRouter();
    const [quotes] = useState<Quote[]>(MOCK_QUOTES);
    const [filter, setFilter] = useState<string>('all');
    const [search, setSearch] = useState('');

    const filteredQuotes = quotes.filter(q => {
        const matchesFilter = filter === 'all' || q.status === filter;
        const matchesSearch = q.patient.toLowerCase().includes(search.toLowerCase()) ||
            q.treatment.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, { label: string; class: string }> = {
            draft: { label: 'Draft', class: styles.statusDraft },
            sent: { label: 'Sent', class: styles.statusSent },
            viewed: { label: 'Viewed', class: styles.statusViewed },
            accepted: { label: 'Accepted', class: styles.statusAccepted },
            rejected: { label: 'Rejected', class: styles.statusRejected },
            expired: { label: 'Expired', class: styles.statusExpired },
        };
        return statusMap[status] || { label: status, class: '' };
    };

    const formatCurrency = (min: number, max: number) =>
        `₹${(min / 100000).toFixed(1)}L - ₹${(max / 100000).toFixed(1)}L`;

    const totalValue = quotes.reduce((sum, q) => sum + (q.costMin + q.costMax) / 2, 0);

    return (
        <DashboardLayout role="hospital" navItems={hospitalNavItems} title="Quotes">
            <div className={styles.container}>
                <div className={styles.header}>
                    <div>
                        <h2>Quote Management</h2>
                        <p>Create and manage patient quotes</p>
                    </div>
                    <button className={styles.addBtn} onClick={() => router.push('/hospital/quotes/new')}>
                        <Plus size={18} />
                        New Quote
                    </button>
                </div>

                <div className={styles.statsRow}>
                    <div className={styles.statBox}>
                        <span className={styles.statValue}>{quotes.length}</span>
                        <span className={styles.statLabel}>Total Quotes</span>
                    </div>
                    <div className={styles.statBox}>
                        <span className={styles.statValue}>{quotes.filter(q => q.status === 'sent' || q.status === 'viewed').length}</span>
                        <span className={styles.statLabel}>Pending</span>
                    </div>
                    <div className={styles.statBox}>
                        <span className={styles.statValue}>{quotes.filter(q => q.status === 'accepted').length}</span>
                        <span className={styles.statLabel}>Accepted</span>
                    </div>
                    <div className={styles.statBox}>
                        <span className={styles.statValue}>₹{(totalValue / 100000).toFixed(1)}L</span>
                        <span className={styles.statLabel}>Pipeline Value</span>
                    </div>
                </div>

                <div className={styles.filters}>
                    <div className={styles.searchBox}>
                        <Search size={16} className={styles.searchIcon} />
                        <input type="text" placeholder="Search quotes..." value={search} onChange={(e) => setSearch(e.target.value)} className={styles.searchInput} />
                    </div>
                    <div className={styles.filterTabs}>
                        {['all', 'draft', 'sent', 'viewed', 'accepted', 'rejected'].map((f) => (
                            <button key={f} className={`${styles.filterTab} ${filter === f ? styles.filterTabActive : ''}`} onClick={() => setFilter(f)}>{f === 'all' ? 'All' : f}</button>
                        ))}
                    </div>
                </div>

                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Quote ID</th>
                                <th>Patient</th>
                                <th>Treatment</th>
                                <th>Cost Range</th>
                                <th>Status</th>
                                <th>Valid Until</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredQuotes.map((q) => (
                                <tr key={q.id} onClick={() => router.push(`/hospital/quotes/${q.id}`)}>
                                    <td className={styles.refCell}>{q.refNumber}</td>
                                    <td className={styles.patientCell}>{q.patient}</td>
                                    <td>{q.treatment}</td>
                                    <td>{formatCurrency(q.costMin, q.costMax)}</td>
                                    <td><span className={`${styles.statusBadge} ${getStatusBadge(q.status).class}`}>{getStatusBadge(q.status).label}</span></td>
                                    <td className={styles.dateCell}>{q.validUntil}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
}
