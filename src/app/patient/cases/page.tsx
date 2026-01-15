'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useApiAuth } from '@/lib/api-auth';

import StatusBadge from '@/components/dashboard/StatusBadge';
import EmptyState, { EmptyStates } from '@/components/dashboard/EmptyState';
import HelpButton from '@/components/patient/HelpButton';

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
    const { apiClient } = useApiAuth();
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
    }, [sessionStatus, router, apiClient]);

    const fetchCases = async () => {
        try {
            const data = await apiClient.get<{ cases: Case[] }>('/api/patient/cases');
            setCases(data.cases);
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

            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <>
            <div className={styles.pageHeader}>
                <h1 className={styles.pageTitle}>My Cases</h1>
                <p className={styles.pageDescription}>
                    View and manage all your treatment cases.
                </p>
            </div>

            {/* Filters */}
            <div className={styles.filters}>
                <button
                    className={`${styles.filterButton} ${filter === 'all' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'}`}
                    onClick={() => setFilter('all')}
                >
                    All Cases ({cases.length})
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'NEW' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'}`}
                    onClick={() => setFilter('NEW')}
                >
                    New
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'REVIEW' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'}`}
                    onClick={() => setFilter('REVIEW')}
                >
                    Under Review
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'QUOTE_SHARED' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'}`}
                    onClick={() => setFilter('QUOTE_SHARED')}
                >
                    Quote Shared
                </button>
            </div>

            {/* Cases Table */}
            {filteredCases.length === 0 ? (
                <EmptyState
                    {...EmptyStates.noCases('patient')}
                />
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

            {/* Help Button - Always Available */}
            <HelpButton />
        </>
    );
}
