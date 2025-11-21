'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import StatusBadge from '@/components/dashboard/StatusBadge';
import styles from './dashboard.module.css';

interface Case {
    id: string;
    status: string;
    treatmentType: string;
    destinationCity: string;
    createdAt: string;
    quotes: any[];
    payments: any[];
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

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated') {
            fetchCases();
        }
    }, [status, router]);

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
                <h1 className={styles.pageTitle}>Welcome back, {session?.user?.name}!</h1>
                <p className={styles.pageDescription}>
                    Here's an overview of your medical treatment journey with AstraVeda.
                </p>
            </div>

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
        </DashboardLayout>
    );
}
