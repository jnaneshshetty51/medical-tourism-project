'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { patientNavLinks } from '@/lib/patientNav';
import styles from './journey.module.css';

interface TimelineItem {
    id: string;
    caseId: string;
    caseTitle: string;
    name: string;
    description: string | null;
    category: string;
    status: string;
    expectedDate: string | null;
    actualDate: string | null;
    type: string;
}

interface JourneyStats {
    totalCases: number;
    activeCases: number;
    completedMilestones: number;
    pendingMilestones: number;
    inProgressMilestones: number;
}

export default function PatientJourneyPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [timeline, setTimeline] = useState<TimelineItem[]>([]);
    const [stats, setStats] = useState<JourneyStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedCase, setSelectedCase] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated') {
            fetchJourney();
        }
    }, [status, router]);

    const fetchJourney = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/patient/journey');
            if (res.ok) {
                const data = await res.json();
                setTimeline(data.timeline || []);
                setStats(data.stats || null);
            }
        } catch (error) {
            console.error('Error fetching journey:', error);
        } finally {
            setLoading(false);
        }
    };

    const getCategoryIcon = (category: string) => {
        const icons: Record<string, string> = {
            ENQUIRY: '📋',
            QUOTE: '💰',
            PAYMENT: '💳',
            DOCUMENT: '📄',
            TRAVEL: '✈️',
            TREATMENT: '🏥',
            RECOVERY: '🩺',
            FOLLOW_UP: '📅',
        };
        return icons[category] || '📌';
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            COMPLETED: '#10b981',
            IN_PROGRESS: '#3b82f6',
            PENDING: '#f59e0b',
            DELAYED: '#ef4444',
            CANCELLED: '#6b7280',
        };
        return colors[status] || '#6b7280';
    };

    const filteredTimeline = timeline.filter(item => {
        if (selectedCase !== 'all' && item.caseId !== selectedCase) return false;
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        return true;
    });

    const getUniqueCases = () => {
        const cases = new Map();
        timeline.forEach(item => {
            if (!cases.has(item.caseId)) {
                cases.set(item.caseId, {
                    id: item.caseId,
                    title: item.caseTitle,
                });
            }
        });
        return Array.from(cases.values());
    };

    if (status === 'loading' || loading) {
        return (
            <DashboardLayout navLinks={patientNavLinks} title="Patient Portal">
                <div>Loading journey timeline...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout navLinks={patientNavLinks} title="Patient Portal">
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>My Treatment Journey</h1>
                    <p className={styles.pageDescription}>
                        Track your complete medical treatment journey from enquiry to recovery.
                    </p>
                </div>
            </div>

            {/* Stats Cards */}
            {stats && (
                <div className={styles.statsGrid}>
                    <div className={styles.statCard}>
                        <div className={styles.statValue}>{stats.totalCases}</div>
                        <div className={styles.statLabel}>Total Cases</div>
                    </div>
                    <div className={styles.statCard}>
                        <div className={styles.statValue}>{stats.activeCases}</div>
                        <div className={styles.statLabel}>Active Cases</div>
                    </div>
                    <div className={styles.statCard}>
                        <div className={styles.statValue}>{stats.completedMilestones}</div>
                        <div className={styles.statLabel}>Completed</div>
                    </div>
                    <div className={styles.statCard}>
                        <div className={styles.statValue}>{stats.pendingMilestones}</div>
                        <div className={styles.statLabel}>Pending</div>
                    </div>
                    <div className={styles.statCard}>
                        <div className={styles.statValue}>{stats.inProgressMilestones}</div>
                        <div className={styles.statLabel}>In Progress</div>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className={styles.filters}>
                <div className={styles.filterGroup}>
                    <label>Filter by Case:</label>
                    <select
                        value={selectedCase}
                        onChange={(e) => setSelectedCase(e.target.value)}
                        className={styles.filterSelect}
                    >
                        <option value="all">All Cases</option>
                        {getUniqueCases().map(caseItem => (
                            <option key={caseItem.id} value={caseItem.id}>
                                {caseItem.title}
                            </option>
                        ))}
                    </select>
                </div>
                <div className={styles.filterGroup}>
                    <label>Filter by Status:</label>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className={styles.filterSelect}
                    >
                        <option value="all">All Status</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="PENDING">Pending</option>
                        <option value="DELAYED">Delayed</option>
                    </select>
                </div>
            </div>

            {/* Timeline */}
            {filteredTimeline.length === 0 ? (
                <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>🗺️</div>
                    <h3>No journey data yet</h3>
                    <p>Your treatment journey timeline will appear here as you progress.</p>
                </div>
            ) : (
                <div className={styles.timeline}>
                    {filteredTimeline.map((item, index) => (
                        <div key={item.id} className={styles.timelineItem}>
                            <div className={styles.timelineMarker}>
                                <div
                                    className={styles.markerIcon}
                                    style={{ backgroundColor: getStatusColor(item.status) }}
                                >
                                    {getCategoryIcon(item.category)}
                                </div>
                                {index < filteredTimeline.length - 1 && (
                                    <div className={styles.timelineLine} />
                                )}
                            </div>
                            <div className={styles.timelineContent}>
                                <div className={styles.timelineHeader}>
                                    <h3 className={styles.timelineTitle}>{item.name}</h3>
                                    <span
                                        className={styles.statusBadge}
                                        style={{ backgroundColor: getStatusColor(item.status) }}
                                    >
                                        {item.status}
                                    </span>
                                </div>
                                <p className={styles.timelineDescription}>
                                    {item.description || 'No description available'}
                                </p>
                                <div className={styles.timelineMeta}>
                                    <span className={styles.caseLink} onClick={() => router.push(`/patient/cases/${item.caseId}`)}>
                                        {item.caseTitle}
                                    </span>
                                    <span className={styles.timelineDate}>
                                        {item.expectedDate
                                            ? new Date(item.expectedDate).toLocaleDateString()
                                            : 'Date TBD'}
                                    </span>
                                    {item.actualDate && item.actualDate !== item.expectedDate && (
                                        <span className={styles.actualDate}>
                                            Actual: {new Date(item.actualDate).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </DashboardLayout>
    );
}

