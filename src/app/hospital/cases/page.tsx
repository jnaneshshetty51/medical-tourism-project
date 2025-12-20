'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import BulkActions from '@/components/hospital/BulkActions';
import CaseFilters from '@/components/admin/CaseFilters';
import EmptyState, { EmptyStates } from '@/components/dashboard/EmptyState';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import styles from './cases.module.css';

export default function HospitalCasesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [cases, setCases] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCases, setSelectedCases] = useState<Set<string>>(new Set());

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated' && session?.user?.role === 'HOSPITAL') {
            fetchCases();
        } else if (status === 'authenticated') {
            router.push('/');
        }
    }, [status, session, router, searchParams]);

    const fetchCases = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            
            // Get all filter params from URL
            const statusParam = searchParams.get('status');
            const searchParam = searchParams.get('search');
            const treatmentTypeParam = searchParams.get('treatmentType');
            const countryParam = searchParams.get('country');
            const dateFromParam = searchParams.get('dateFrom');
            const dateToParam = searchParams.get('dateTo');
            
            if (statusParam && statusParam !== 'all') params.append('status', statusParam);
            if (searchParam) params.append('search', searchParam);
            if (treatmentTypeParam && treatmentTypeParam !== 'all') params.append('treatmentType', treatmentTypeParam);
            if (countryParam && countryParam !== 'all') params.append('country', countryParam);
            if (dateFromParam) params.append('dateFrom', dateFromParam);
            if (dateToParam) params.append('dateTo', dateToParam);
            
            const res = await fetch(`/api/hospital/cases?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                setCases(data.cases || []);
            }
        } catch (error) {
            console.error('Error fetching cases:', error);
        } finally {
            setLoading(false);
        }
    };



    if (loading || status === 'loading') {
        return (
            <div className={styles.loadingState}>
                <div className={styles.loadingSpinner}></div>
                <div className={styles.loadingText}>Loading cases...</div>
            </div>
        );
    }
    return (
        <div className={styles.container}>
            {/* Enhanced Page Header */}
            <div className={styles.pageHeader}>
                <h1 className={styles.pageTitle}>Cases</h1>
                <p className={styles.pageDescription}>
                    Manage assigned cases and quotes
                </p>
            </div>

            {/* Enhanced Filters */}
            <CaseFilters showAssignedTo={false} />

            {/* Bulk Actions */}
            {cases.length > 0 && (
                <BulkActions
                    selectedItems={Array.from(selectedCases)}
                    totalItems={cases.length}
                    onSelectAll={() => setSelectedCases(new Set(cases.map(c => c.caseId)))}
                    onDeselectAll={() => setSelectedCases(new Set())}
                    onBulkAction={async (action, itemIds) => {
                        if (action === 'update') {
                            // Handle bulk status update
                            const newStatus = prompt('Enter new status (PENDING, SUBMITTED, APPROVED, COMPLETED):');
                            if (newStatus) {
                                const res = await fetch('/api/hospital/cases/bulk', {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ caseIds: itemIds, status: newStatus }),
                                });
                                if (res.ok) {
                                    fetchCases();
                                }
                            }
                        } else if (action === 'export') {
                            // Handle bulk export
                            window.open(`/api/hospital/cases/export?ids=${itemIds.join(',')}`, '_blank');
                        } else if (action === 'delete') {
                            // Handle bulk delete
                            const res = await fetch('/api/hospital/cases/bulk', {
                                method: 'DELETE',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ caseIds: itemIds }),
                            });
                            if (res.ok) {
                                fetchCases();
                            }
                        }
                    }}
                    availableActions={['update', 'export']}
                />
            )}

            {/* Enhanced Cases Table */}
            {cases.length === 0 ? (
                <EmptyState
                    {...(searchParams.get('search') || searchParams.get('status') !== 'all' || searchParams.get('treatmentType') !== 'all' || searchParams.get('country') !== 'all'
                        ? EmptyStates.noSearchResults
                        : EmptyStates.noCases('hospital'))}
                />
            ) : (
                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead className={styles.tableHeader}>
                            <tr>
                                <th style={{ width: '40px' }}>
                                    <input
                                        type="checkbox"
                                        checked={selectedCases.size === cases.length && cases.length > 0}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedCases(new Set(cases.map(c => c.caseId)));
                                            } else {
                                                setSelectedCases(new Set());
                                            }
                                        }}
                                    />
                                </th>
                                <th>Case ID</th>
                                <th>Patient</th>
                                <th>Treatment</th>
                                <th>Status</th>
                                <th>Due Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody className={styles.tableBody}>
                            {cases.map((caseItem) => (
                                <tr key={caseItem.id} className={styles.tableRow}>
                                    <td className={styles.tableCell}>
                                        <input
                                            type="checkbox"
                                            checked={selectedCases.has(caseItem.caseId)}
                                            onChange={(e) => {
                                                const newSelected = new Set(selectedCases);
                                                if (e.target.checked) {
                                                    newSelected.add(caseItem.caseId);
                                                } else {
                                                    newSelected.delete(caseItem.caseId);
                                                }
                                                setSelectedCases(newSelected);
                                            }}
                                        />
                                    </td>
                                    <td className={`${styles.tableCell} ${styles.tableCellCaseId}`}>
                                        {caseItem.caseId.slice(0, 8)}
                                    </td>
                                    <td className={`${styles.tableCell} ${styles.tableCellPatient}`}>
                                        {caseItem.patientName || 'N/A'}
                                    </td>
                                    <td className={`${styles.tableCell} ${styles.tableCellTreatment}`}>
                                        {caseItem.treatmentType || 'N/A'}
                                    </td>
                                    <td className={styles.tableCell}>
                                        <span
                                            className={`${styles.statusBadge} ${caseItem.status === 'PENDING'
                                                ? styles.pending
                                                : caseItem.status === 'SUBMITTED'
                                                    ? styles.submitted
                                                    : caseItem.status === 'APPROVED'
                                                        ? styles.approved
                                                        : caseItem.status === 'COMPLETED'
                                                            ? styles.completed
                                                            : styles.default
                                                }`}
                                        >
                                            {caseItem.status}
                                        </span>
                                    </td>
                                    <td className={`${styles.tableCell} ${styles.tableCellDate}`}>
                                        {caseItem.dueDate
                                            ? new Date(caseItem.dueDate).toLocaleDateString()
                                            : 'N/A'}
                                    </td>
                                    <td className={styles.tableCell}>
                                        <Link
                                            href={`/hospital/cases/${caseItem.caseId}`}
                                            className={styles.actionLink}
                                        >
                                            View
                                            <ArrowRight className="w-4 h-4" />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
