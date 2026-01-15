'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Calendar, Clock, User, Briefcase, Search } from 'lucide-react';
import { DashboardLayout, NavItem } from '@/components/layouts';
import styles from '../cases/page.module.css';

const doctorNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/doctor', icon: <User size={18} /> },
    { id: 'cases', label: 'My Cases', href: '/doctor/cases', icon: <User size={18} /> },
    { id: 'schedule', label: 'Schedule', href: '/doctor/schedule', icon: <Calendar size={18} /> },
];

interface Appointment {
    id: string;
    title: string;
    description: string | null;
    date: string;
    duration: number;
    status: string;
    case: {
        id: string;
        treatmentType: string;
        referenceNumber: string;
        patient: {
            name: string;
            email: string;
        };
    };
}

export default function DoctorSchedulePage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [filter, setFilter] = useState<string>('all');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    useEffect(() => {
        if (status === 'authenticated' && session?.user?.role === 'DOCTOR') {
            fetchAppointments();
        }
    }, [status, session, filter]);

    const fetchAppointments = async () => {
        try {
            const params = new URLSearchParams();
            if (filter !== 'all') {
                params.append('status', filter);
            }
            const res = await fetch(`/api/doctor/appointments?${params.toString()}`, {
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                setAppointments(data.appointments || []);
            } else {
                const errorData = await res.json();
                setError(errorData.error || 'Failed to load appointments');
            }
        } catch (err) {
            console.error('Error fetching appointments:', err);
            setError('An error occurred while loading appointments');
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            PENDING: '#FF9500',
            CONFIRMED: '#007AFF',
            COMPLETED: '#34C759',
            CANCELLED: '#ff3b30',
        };
        return colors[status] || '#8E8E93';
    };

    if (status === 'loading' || loading) {
        return (
            <DashboardLayout role="doctor" navItems={doctorNavItems} title="Schedule">
                <div className={styles.loading}>Loading schedule...</div>
            </DashboardLayout>
        );
    }

    if (error) {
        return (
            <DashboardLayout role="doctor" navItems={doctorNavItems} title="Schedule">
                <div className={styles.error}>
                    <p>{error}</p>
                    <button onClick={fetchAppointments}>Retry</button>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout role="doctor" navItems={doctorNavItems} title="Schedule">
            <div className={styles.container}>
                <div className={styles.header}>
                    <div>
                        <h1>My Schedule</h1>
                        <p>View and manage your appointments</p>
                    </div>
                </div>

                <div className={styles.filters}>
                    {['all', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((status) => (
                        <button
                            key={status}
                            className={`${styles.filterButton} ${filter === status ? styles.filterButtonActive : ''}`}
                            onClick={() => setFilter(status)}
                        >
                            {status.charAt(0) + status.slice(1).toLowerCase()}
                        </button>
                    ))}
                </div>

                {appointments.length === 0 ? (
                    <div className={styles.empty}>
                        <Calendar size={48} />
                        <p>No appointments found</p>
                    </div>
                ) : (
                    <div className={styles.list}>
                        {appointments.map((appointment) => (
                            <div key={appointment.id} className={styles.card}>
                                <div className={styles.cardHeader}>
                                    <div>
                                        <h3>{appointment.title}</h3>
                                        <p className={styles.cardSubtext}>
                                            {appointment.case.patient.name} • {appointment.case.treatmentType}
                                        </p>
                                    </div>
                                    <span
                                        className={styles.statusBadge}
                                        style={{ backgroundColor: getStatusColor(appointment.status) }}
                                    >
                                        {appointment.status}
                                    </span>
                                </div>
                                <div className={styles.cardBody}>
                                    <div className={styles.infoRow}>
                                        <Clock size={16} />
                                        <span>
                                            {new Date(appointment.date).toLocaleDateString()} at{' '}
                                            {new Date(appointment.date).toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </span>
                                    </div>
                                    <div className={styles.infoRow}>
                                        <Briefcase size={16} />
                                        <span>Case: {appointment.case.referenceNumber}</span>
                                    </div>
                                    {appointment.description && (
                                        <div className={styles.infoRow}>
                                            <p>{appointment.description}</p>
                                        </div>
                                    )}
                                </div>
                                <div className={styles.cardActions}>
                                    <button
                                        className={styles.viewButton}
                                        onClick={() => router.push(`/doctor/cases/${appointment.case.id}`)}
                                    >
                                        View Case
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
