'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import StatusBadge from '@/components/dashboard/StatusBadge';
import styles from './cases.module.css';

interface Case {
    id: string;
    status: string;
    treatmentType: string;
    destinationCity: string;
    createdAt: string;
    quotes: any[];
    payments: any[];
}

export default function PatientCases() {
    const router = useRouter();
    const { status: sessionStatus } = useSession();
    const [cases, setCases] = useState<Case[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (sessionStatus === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (sessionStatus === 'authenticated') {
            fetchCases();
        }
    }, [sessionStatus, router]);

    const fetchCases = async () => {
        try {
            const res = await fetch('/api/patient/cases');
            if (res.ok) {
                const data = await res.json();
                setCases(data.cases);
            }
        } catch (error) {
            console.error('Error fetching cases:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredCases = filter === 'all'
        ? cases
        : cases.filter(c => c.status === filter);

    if (sessionStatus === 'loading' || loading) {
        return (
            <DashboardLayout
                navLinks={[
                    { href: '/patient/dashboard', label: 'Dashboard', icon: '📊' },
                    { href: '/patient/cases', label: 'My Cases', icon: '📋' },
                ]}
                title="Patient Portal"
            >
                <div>Loading...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout
            navLinks={[
                { href: '/patient/dashboard', label: 'Dashboard', icon: '📊' },
                { href: '/patient/cases', label: 'My Cases', icon: '📋' },
            ]}
            title="Patient Portal"
        >
            <div className={styles.pageHeader}>
                <h1 className={styles.pageTitle}>My Cases</h1>
                <p className={styles.pageDescription}>
                    View and manage all your treatment cases.
                </p>
            </div>

            {/* Filters */}
            <div className={styles.filters}>
                <button
                    className={`${styles.filterButton} ${filter === 'all' ? styles.active : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All Cases ({cases.length})
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'NEW' ? styles.active : ''}`}
                    onClick={() => setFilter('NEW')}
                >
                    New
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'REVIEW' ? styles.active : ''}`}
                    onClick={() => setFilter('REVIEW')}
                >
                    Under Review
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'QUOTE_SHARED' ? styles.active : ''}`}
                    onClick={() => setFilter('QUOTE_SHARED')}
                >
                    Quote Shared
                </button>
            </div>

            {/* Cases Table */}
            {filteredCases.length === 0 ? (
                <div className={styles.emptyState}>
                    <p>No cases found.</p>
                    <a href="/get-treatment-plan" className="btn btn-primary">
                        Get Treatment Plan
                    </a>
                </div>
            ) : (
                <div className={styles.casesTable}>
                    <table>
                        <thead>
                            <tr>
                                <th>Case ID</th>
                                <th>Treatment</th>
                                <th>Destination</th>
                                <th>Status</th>
                                <th>Quotes</th>
                                <th>Created</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCases.map((caseItem) => (
                                <tr key={caseItem.id}>
                                    <td className={styles.caseId}>#{caseItem.id.slice(0, 8)}</td>
                                    <td>{caseItem.treatmentType || 'Not specified'}</td>
                                    <td>{caseItem.destinationCity || 'Not specified'}</td>
                                    <td>
                                        <StatusBadge status={caseItem.status} />
                                    </td>
                                    <td>{caseItem.quotes.length}</td>
                                    <td>{new Date(caseItem.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <a
                                            href={`/patient/cases/${caseItem.id}`}
                                            className={styles.viewButton}
                                        >
                                            View Details
                                        </a>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </DashboardLayout>
    );
}
