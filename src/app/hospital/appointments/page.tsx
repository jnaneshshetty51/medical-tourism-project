'use client';

import { useState, useEffect } from 'react';

import { Plus, Calendar, Clock, CheckCircle, XCircle, AlertCircle, Filter } from 'lucide-react';
import styles from './appointments.module.css';

interface Appointment {
    id: string;
    title: string;
    description: string | null;
    date: string;
    duration: number;
    type: string;
    status: string;
    meetingLink: string | null;
    videoCallProvider: string | null;
    case: {
        id: string;
        treatmentType: string | null;
        patient: {
            name: string | null;
            email: string | null;
        };
    };
}

export default function HospitalAppointmentsPage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'>('all');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedDate, setSelectedDate] = useState<string>('');

    useEffect(() => {
        fetchAppointments();
    }, [filter]);

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            const params = filter !== 'all' ? `?status=${filter.toUpperCase()}` : '';
            const res = await fetch(`/api/hospital/appointments${params}`);
            if (res.ok) {
                const data = await res.json();
                setAppointments(data.appointments || []);
                setStats(data.stats || null);
            }
        } catch (error) {
            console.error('Error fetching appointments:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'CONFIRMED':
                return <CheckCircle className={styles.statusIcon} style={{ color: '#10b981' }} />;
            case 'COMPLETED':
                return <CheckCircle className={styles.statusIcon} style={{ color: '#3b82f6' }} />;
            case 'CANCELLED':
                return <XCircle className={styles.statusIcon} style={{ color: '#ef4444' }} />;
            default:
                return <Clock className={styles.statusIcon} style={{ color: '#f59e0b' }} />;
        }
    };

    const getStatusBadge = (status: string) => {
        const badges: Record<string, string> = {
            PENDING: styles.pending,
            CONFIRMED: styles.confirmed,
            COMPLETED: styles.completed,
            CANCELLED: styles.cancelled,
        };
        return badges[status] || styles.pending;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Appointments Management</h1>
                    <p className={styles.pageDescription}>
                        Manage all appointments for your hospital's cases.
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className={styles.createButton}
                >
                    <Plus className={styles.plusIcon} />
                    Create Appointment
                </button>
            </div>

            {/* Stats */}
            {
                stats && (
                    <div className={styles.statsGrid}>
                        <div className={styles.statCard}>
                            <div className={styles.statValue}>{stats.total}</div>
                            <div className={styles.statLabel}>Total</div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statValue}>{stats.pending}</div>
                            <div className={styles.statLabel}>Pending</div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statValue}>{stats.confirmed}</div>
                            <div className={styles.statLabel}>Confirmed</div>
                        </div>
                        <div className={styles.statCard}>
                            <div className={styles.statValue}>{stats.completed}</div>
                            <div className={styles.statLabel}>Completed</div>
                        </div>
                    </div>
                )
            }

            {/* Filters */}
            <div className={styles.filters}>
                <button
                    className={`${styles.filterButton} ${filter === 'all' ? styles.active : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All ({stats?.total || 0})
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'pending' ? styles.active : ''}`}
                    onClick={() => setFilter('pending')}
                >
                    Pending ({stats?.pending || 0})
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'confirmed' ? styles.active : ''}`}
                    onClick={() => setFilter('confirmed')}
                >
                    Confirmed ({stats?.confirmed || 0})
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'completed' ? styles.active : ''}`}
                    onClick={() => setFilter('completed')}
                >
                    Completed ({stats?.completed || 0})
                </button>
            </div>

            {/* Appointments List */}
            {
                appointments.length === 0 ? (
                    <div className={styles.emptyState}>
                        <Calendar className={styles.emptyIcon} />
                        <h3>No appointments found</h3>
                        <p>Create your first appointment to get started.</p>
                    </div>
                ) : (
                    <div className={styles.appointmentsList}>
                        {appointments.map((appointment) => (
                            <div key={appointment.id} className={styles.appointmentCard}>
                                <div className={styles.appointmentHeader}>
                                    <div className={styles.appointmentTitleRow}>
                                        {getStatusIcon(appointment.status)}
                                        <h3 className={styles.appointmentTitle}>{appointment.title}</h3>
                                        <span className={`${styles.statusBadge} ${getStatusBadge(appointment.status)}`}>
                                            {appointment.status}
                                        </span>
                                    </div>
                                    <div className={styles.appointmentMeta}>
                                        <div className={styles.metaItem}>
                                            <Calendar className={styles.metaIcon} />
                                            <span>{new Date(appointment.date).toLocaleDateString()}</span>
                                        </div>
                                        <div className={styles.metaItem}>
                                            <Clock className={styles.metaIcon} />
                                            <span>
                                                {new Date(appointment.date).toLocaleTimeString('en-US', {
                                                    hour: 'numeric',
                                                    minute: '2-digit',
                                                })} ({appointment.duration} min)
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className={styles.appointmentBody}>
                                    <div className={styles.patientInfo}>
                                        <p className={styles.patientName}>
                                            {appointment.case.patient.name || 'Patient'}
                                        </p>
                                        <p className={styles.caseInfo}>
                                            {appointment.case.treatmentType || 'Treatment'}
                                        </p>
                                    </div>
                                    {appointment.description && (
                                        <p className={styles.description}>{appointment.description}</p>
                                    )}
                                    {appointment.meetingLink && (
                                        <a
                                            href={appointment.meetingLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={styles.meetingLink}
                                        >
                                            Join Meeting →
                                        </a>
                                    )}
                                </div>
                                <div className={styles.appointmentActions}>
                                    <button className={styles.actionButton}>View Details</button>
                                    {appointment.status === 'PENDING' && (
                                        <button className={styles.actionButtonPrimary}>Confirm</button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )
            }

        </>
    );
}












