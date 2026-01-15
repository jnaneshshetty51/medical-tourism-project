'use client';


import { AppointmentListEnhanced } from '@/components/patient/AppointmentListEnhanced';
import { AppointmentRequestModal } from '@/components/patient/AppointmentRequestModal';
import { QuickAppointmentScheduler } from '@/components/patient/QuickAppointmentScheduler';
import AppointmentCalendar from '@/components/patient/AppointmentCalendar';
import { useState, useEffect } from 'react';
import { Plus, Calendar as CalendarIcon, List } from 'lucide-react';
import { useApiAuth } from '@/lib/api-auth';

import styles from './appointments.module.css';

interface Appointment {
    id: string;
    title: string;
    date: string;
    duration: number;
    type: string;
    status: string;
}

export default function AppointmentsPage() {
    const { apiClient } = useApiAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeCaseId, setActiveCaseId] = useState<string>('');
    const [cases, setCases] = useState<any[]>([]);
    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch active cases to allow selecting which case to book for
        const fetchCases = async () => {
            try {
                const data = await apiClient.get<{ cases: any[] }>('/api/patient/cases');
                if (data.cases && data.cases.length > 0) {
                    setCases(data.cases);
                    setActiveCaseId(data.cases[0].id);
                }
            } catch (error) {
                console.error('Error fetching cases:', error);
            }
        };
        fetchCases();

        // Fetch appointments for calendar view
        fetchAppointments();
    }, [apiClient]);

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            const data = await apiClient.get<{ appointments: Appointment[] }>('/api/patient/appointments', {
                params: { filter: 'all' }
            });
            setAppointments(data.appointments || []);
        } catch (error) {
            console.error('Error fetching appointments:', error);
        } finally {
            setLoading(false);
        }
    };

    const getAppointmentsForDate = (date: Date) => {
        if (!appointments.length) return [];
        const dateStr = date.toISOString().split('T')[0];
        return appointments.filter(apt => {
            const aptDate = new Date(apt.date).toISOString().split('T')[0];
            return aptDate === dateStr;
        });
    };

    const handleDateSelect = (date: Date) => {
        setSelectedDate(date);
        const dayAppointments = getAppointmentsForDate(date);
        if (dayAppointments.length > 0) {
            // Could show a modal or scroll to appointments
        }
    };

    return (
        <div className="appointments-page-container">
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>My Appointments</h1>
                    <p className={styles.pageDescription}>
                        Manage your consultations and follow-ups.
                    </p>
                </div>
                <div className={styles.headerActions}>
                    <div className={styles.viewToggle}>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`${styles.viewButton} ${viewMode === 'list' ? styles.active : ''}`}
                            title="List View"
                        >
                            <List className={styles.viewIcon} />
                            List
                        </button>
                        <button
                            onClick={() => setViewMode('calendar')}
                            className={`${styles.viewButton} ${viewMode === 'calendar' ? styles.active : ''}`}
                            title="Calendar View"
                        >
                            <CalendarIcon className={styles.viewIcon} />
                            Calendar
                        </button>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        disabled={cases.length === 0}
                        className={styles.requestButton}
                    >
                        <Plus className={styles.plusIcon} />
                        Request Appointment
                    </button>
                </div>
            </div>

            {viewMode === 'calendar' ? (
                <div className={styles.calendarView}>
                    <div className={styles.calendarContainer}>
                        <AppointmentCalendar
                            selectedDate={selectedDate}
                            onDateSelect={handleDateSelect}
                            availableSlots={[]}
                            loading={loading}
                        />
                    </div>
                    {selectedDate && (
                        <div className={styles.dateAppointments}>
                            <h3 className={styles.dateTitle}>
                                Appointments on {selectedDate.toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </h3>
                            {getAppointmentsForDate(selectedDate).length === 0 ? (
                                <div className={styles.noAppointments}>
                                    No appointments scheduled for this date.
                                </div>
                            ) : (
                                <div className={styles.appointmentsList}>
                                    {getAppointmentsForDate(selectedDate).map((apt) => (
                                        <div key={apt.id} className={styles.appointmentCard}>
                                            <div className={styles.appointmentTime}>
                                                {new Date(apt.date).toLocaleTimeString('en-US', {
                                                    hour: 'numeric',
                                                    minute: '2-digit',
                                                })}
                                            </div>
                                            <div className={styles.appointmentDetails}>
                                                <h4 className={styles.appointmentTitle}>{apt.title}</h4>
                                                <p className={styles.appointmentType}>{apt.type}</p>
                                                <span className={`${styles.statusBadge} ${styles[apt.status.toLowerCase()]}`}>
                                                    {apt.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ) : (
                <>
                    {cases.length > 0 ? (
                        <QuickAppointmentScheduler
                            cases={cases.map((c) => ({
                                id: c.id,
                                treatmentType: c.treatmentType,
                                destinationCity: c.destinationCity,
                            }))}
                            onScheduled={() => {
                                setIsModalOpen(false);
                                fetchAppointments();
                                window.location.reload();
                            }}
                        />
                    ) : (
                        <div className={styles.emptyState}>
                            Add a treatment plan to start booking appointments.
                        </div>
                    )}

                    <AppointmentListEnhanced />
                </>
            )}

            {activeCaseId && (
                <AppointmentRequestModal
                    caseId={activeCaseId}
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onRequestComplete={() => {
                        fetchAppointments();
                        window.location.reload();
                    }}
                />
            )}

        </div>
    );
}
