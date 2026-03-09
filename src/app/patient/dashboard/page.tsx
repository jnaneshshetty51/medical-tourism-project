'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { FolderOpen, MessageSquare, Calendar } from 'lucide-react';
import AppointmentWidget from '@/components/patient/dashboard/AppointmentWidget';
import styles from './page.module.css';

interface CaseItem {
    id: string;
    treatment: string;
    hospital: string;
    status: string;
    date: string;
}

interface DashboardStats {
    totalCases: number;
    activeCases: number;
    quotesReceived: number;
    pendingPayments: number;
    upcomingAppointments: number;
}

export default function PatientDashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [cases, setCases] = useState<CaseItem[]>([]);
    const [stats, setStats] = useState<DashboardStats>({
        totalCases: 0,
        activeCases: 0,
        quotesReceived: 0,
        pendingPayments: 0,
        upcomingAppointments: 0,
    });

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const res = await fetch('/api/patient/dashboard');
                if (res.ok) {
                    const data = await res.json();
                    setCases(data.recentCases || []);
                    setStats(data.stats || {
                        totalCases: 0,
                        activeCases: 0,
                        quotesReceived: 0,
                        pendingPayments: 0,
                        upcomingAppointments: 0,
                    });
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        if (status === 'authenticated') {
            fetchDashboardData();
        }
    }, [status]);

    if (status === 'loading' || loading) {
        return <div className={styles.loading}>Loading dashboard...</div>;
    }

    return (
        <div className={styles.container}>
            {/* Welcome */}
            <div className={styles.welcome}>
                <h2>Welcome, {session?.user?.name || 'Patient'}</h2>
                <p>Track your medical journey and stay connected with your care team.</p>
            </div>

            {/* Stats */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <span className={styles.statIcon}>📋</span>
                    <div className={styles.statContent}>
                        <span className={styles.statValue}>{stats.totalCases}</span>
                        <span className={styles.statLabel}>Total Cases</span>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statIcon}>🏥</span>
                    <div className={styles.statContent}>
                        <span className={styles.statValue}>{stats.activeCases}</span>
                        <span className={styles.statLabel}>Active</span>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statIcon}>💰</span>
                    <div className={styles.statContent}>
                        <span className={styles.statValue}>{stats.quotesReceived}</span>
                        <span className={styles.statLabel}>Quotes</span>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <span className={styles.statIcon}>📅</span>
                    <div className={styles.statContent}>
                        <span className={styles.statValue}>{stats.upcomingAppointments}</span>
                        <span className={styles.statLabel}>Upcoming</span>
                    </div>
                </div>
            </div>

            {/* Dashboard Grid: Cases and Appointments */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                {/* My Cases */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <h3>My Cases</h3>
                        <button className={styles.viewAllBtn} onClick={() => router.push('/patient/cases')}>
                            View All
                        </button>
                    </div>
                    <div className={styles.casesList}>
                        {cases.length === 0 ? (
                            <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
                                <p>No cases yet. Start by creating a new case.</p>
                            </div>
                        ) : (
                            cases.map((c) => (
                                <div
                                    key={c.id}
                                    className={styles.caseCard}
                                    onClick={() => router.push(`/patient/cases/${c.id}`)}
                                >
                                    <div className={styles.caseInfo}>
                                        <h4>{c.treatment}</h4>
                                        <p>{c.hospital}</p>
                                    </div>
                                    <div className={styles.caseMeta}>
                                        <span className={`${styles.statusBadge} ${c.status === 'In Progress' ? styles.statusActive : styles.statusComplete}`}>
                                            {c.status}
                                        </span>
                                        <span className={styles.caseDate}>
                                            {new Date(c.date).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Appointments Widget */}
                <div className={styles.section} style={{ margin: 0 }}>
                    <AppointmentWidget />
                </div>
            </div>

            {/* Quick Actions */}
            <div className={styles.section}>
                <h3>Quick Actions</h3>
                <div className={styles.actionsGrid}>
                    <button className={styles.actionBtn} onClick={() => router.push('/patient/documents')}>
                        <FolderOpen size={20} />
                        <span>Upload Documents</span>
                    </button>
                    <button className={styles.actionBtn} onClick={() => router.push('/patient/messages')}>
                        <MessageSquare size={20} />
                        <span>Send Message</span>
                    </button>
                    <button className={styles.actionBtn} onClick={() => router.push('/patient/appointments')}>
                        <Calendar size={20} />
                        <span>Book Appointment</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
