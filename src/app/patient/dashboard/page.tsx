'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

import StatCard from '@/components/dashboard/StatCard';
import StatusBadge from '@/components/dashboard/StatusBadge';
import { CaseTimeline } from '@/components/dashboard/CaseTimeline';
import AppointmentWidget from '@/components/patient/dashboard/AppointmentWidget';
import MessageWidget from '@/components/patient/dashboard/MessageWidget';
import NextActionIndicator from '@/components/dashboard/NextActionIndicator';

import styles from './dashboard.module.css';

interface CaseHistory {
    id: string;
    action: string;
    details: string | null;
    performedBy: string | null;
    createdAt: string;
}

interface Case {
    id: string;
    status: string;
    treatmentType: string;
    destinationCity: string;
    createdAt: string;
    quotes: any[];
    payments: any[];
    history?: CaseHistory[];
}

interface Stats {
    totalCases: number;
    activeCases: number;
    quotesReceived: number;
    pendingPayments: number;
}

export default function PatientDashboard() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [cases, setCases] = useState<Case[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [nextActions, setNextActions] = useState<any[]>([]);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated') {
            fetchCases();
            fetchNextActions();
        }
    }, [status, router]);

    const fetchNextActions = async () => {
        try {
            const res = await fetch('/api/patient/dashboard/next-actions');
            if (res.ok) {
                const data = await res.json();
                setNextActions(data.actions || []);
            }
        } catch (error) {
            console.error('Error fetching next actions:', error);
        }
    };

    const fetchCases = async () => {
        try {
            const res = await fetch('/api/patient/cases');
            if (!res.ok) {
                if (res.status === 401) {
                    router.push('/login');
                    return;
                }
                throw new Error(`Failed to fetch cases: ${res.status}`);
            }
            const data = await res.json();
            setCases(data.cases || []);
            setStats(data.stats || {
                totalCases: 0,
                activeCases: 0,
                quotesReceived: 0,
                pendingPayments: 0
            });
        } catch (error) {
            console.error('Error fetching cases:', error);
            setCases([]);
            setStats({
                totalCases: 0,
                activeCases: 0,
                quotesReceived: 0,
                pendingPayments: 0
            });
        } finally {
            setLoading(false);
        }
    };

    if (status === 'loading' || loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <>
            <div className={styles.pageHeader}>
                <h1 className={styles.pageTitle}>Welcome back, {session?.user?.name}!</h1>
                <p className={styles.pageDescription}>
                    Here's an overview of your medical treatment journey with AstraVeda Global Care.
                </p>
            </div>

            {/* Next Action Indicator */}
            {nextActions.length > 0 && (
                <NextActionIndicator actions={nextActions} role="PATIENT" />
            )}

            {/* Stats Grid */}
            <div className={styles.statsGrid}>
                <StatCard
                    title="Total Cases"
                    value={stats?.totalCases || 0}
                    icon="📋"
                    iconColor="primary"
                />
                <StatCard
                    title="Active Cases"
                    value={stats?.activeCases || 0}
                    icon="🔄"
                    iconColor="info"
                />
                <StatCard
                    title="Quotes Received"
                    value={stats?.quotesReceived || 0}
                    icon="💰"
                    iconColor="success"
                />
                <StatCard
                    title="Pending Payments"
                    value={stats?.pendingPayments || 0}
                    icon="⏳"
                    iconColor="warning"
                />
            </div>

            {cases[0]?.history?.length ? (
                <div className="bg-white rounded-xl shadow border border-gray-100 p-6 mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Case Timeline</h3>
                            <p className="text-sm text-gray-500">
                                {cases[0].treatmentType || 'Treatment'} — {cases[0].destinationCity || 'Destination'}
                            </p>
                        </div>
                        <a href={`/patient/cases/${cases[0].id}`} className="text-sm text-blue-600 hover:underline">
                            View Case
                        </a>
                    </div>
                    <CaseTimeline history={cases[0].history!} />
                </div>
            ) : null}

            {/* Widgets Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 items-stretch">
                {/* Upcoming Appointments */}
                <div className="h-full">
                    <AppointmentWidget />
                </div>

                {/* Recent Messages */}
                <div className="h-full">
                    <MessageWidget caseId={cases[0]?.id} />
                </div>
            </div>

            {/* Recent Cases */}
            <div className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2 className={styles.sectionTitle}>Recent Cases</h2>
                    <a href="/patient/cases" className={styles.viewAllLink}>
                        View All →
                    </a>
                </div>

                {cases.length === 0 ? (
                    <div className={styles.emptyState}>
                        <p>No cases yet. Start by getting a free treatment plan!</p>
                        <a href="/get-treatment-plan" className="btn btn-primary">
                            Get Treatment Plan
                        </a>
                    </div>
                ) : (
                    <div className={styles.casesTable}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Treatment</th>
                                    <th>Destination</th>
                                    <th>Status</th>
                                    <th>Quotes</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cases.slice(0, 5).map((caseItem) => (
                                    <tr key={caseItem.id}>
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
                                                View
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
}
