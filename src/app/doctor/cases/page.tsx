'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Briefcase, Search, Filter } from 'lucide-react';
import { DashboardLayout, NavItem } from '@/components/layouts';
import styles from './page.module.css';

const doctorNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/doctor', icon: <Briefcase size={18} /> },
    { id: 'cases', label: 'My Cases', href: '/doctor/cases', icon: <Briefcase size={18} /> },
];

interface CaseItem {
    id: string;
    treatmentType: string;
    status: string;
    referenceNumber: string;
    createdAt: string;
    patient: {
        name: string;
        country: string | null;
    };
    assignmentStatus: string;
}

export default function DoctorCasesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [cases, setCases] = useState<CaseItem[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    useEffect(() => {
        if (status === 'authenticated' && session?.user?.role === 'DOCTOR') {
            fetchCases();
        }
    }, [status, session]);

    const fetchCases = async () => {
        try {
            const res = await fetch('/api/doctor/cases', {
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                setCases(data.cases || []);
            } else {
                const errorData = await res.json();
                setError(errorData.error || 'Failed to load cases');
            }
        } catch (err) {
            console.error('Error fetching cases:', err);
            setError('An error occurred while loading cases');
        } finally {
            setLoading(false);
        }
    };

    const filteredCases = cases.filter((c) => {
        const matchesSearch =
            c.patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.treatmentType.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusClass = (status: string) => {
        const statusLower = status.toLowerCase();
        if (statusLower.includes('pending') || statusLower.includes('assigned')) {
            return styles.statusPending;
        }
        if (statusLower.includes('completed') || statusLower.includes('closed')) {
            return styles.statusCompleted;
        }
        return styles.statusActive;
    };

    if (status === 'loading' || loading) {
        return (
            <DashboardLayout role="doctor" navItems={doctorNavItems} title="My Cases">
                <div className={styles.loading}>Loading cases...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout role="doctor" navItems={doctorNavItems} title="My Cases">
            <div className={styles.container}>
                {/* Filters */}
                <div className={styles.filters}>
                    <div className={styles.searchBox}>
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search by patient, treatment, or reference..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className={styles.searchInput}
                        />
                    </div>
                    <div className={styles.filterGroup}>
                        <Filter size={18} />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className={styles.filterSelect}
                        >
                            <option value="all">All Status</option>
                            <option value="PENDING">Pending</option>
                            <option value="ACTIVE">Active</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="CLOSED">Closed</option>
                        </select>
                    </div>
                </div>

                {/* Cases Table */}
                {error ? (
                    <div className={styles.error}>
                        <p>{error}</p>
                        <button onClick={fetchCases} className={styles.retryButton}>
                            Retry
                        </button>
                    </div>
                ) : filteredCases.length > 0 ? (
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Reference</th>
                                    <th>Patient</th>
                                    <th>Treatment</th>
                                    <th>Status</th>
                                    <th>Assignment</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCases.map((c) => (
                                    <tr
                                        key={c.id}
                                        onClick={() => router.push(`/doctor/cases/${c.id}`)}
                                        className={styles.tableRow}
                                    >
                                        <td className={styles.refCell}>{c.referenceNumber}</td>
                                        <td className={styles.patientCell}>{c.patient.name}</td>
                                        <td>{c.treatmentType}</td>
                                        <td>
                                            <span className={`${styles.statusBadge} ${getStatusClass(c.status)}`}>
                                                {c.status}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={styles.assignmentBadge}>{c.assignmentStatus}</span>
                                        </td>
                                        <td className={styles.dateCell}>
                                            {new Date(c.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className={styles.emptyState}>
                        <Briefcase size={48} />
                        <p>No cases found</p>
                        {searchTerm || statusFilter !== 'all' ? (
                            <button
                                onClick={() => {
                                    setSearchTerm('');
                                    setStatusFilter('all');
                                }}
                                className={styles.clearFiltersButton}
                            >
                                Clear Filters
                            </button>
                        ) : null}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
