'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, Video, MapPin, Edit, X, FileText, Download, Plus } from 'lucide-react';
import { AppointmentCancelModal } from './AppointmentCancelModal';
import { AppointmentRescheduleModal } from './AppointmentRescheduleModal';
import styles from './AppointmentListEnhanced.module.css';

interface Appointment {
    id: string;
    title: string;
    date: string;
    duration: number;
    type: string;
    status: string;
    meetingLink: string | null;
    videoCallProvider: string | null;
    preAppointmentNotes: string | null;
    postAppointmentNotes: string | null;
    parentAppointment: {
        id: string;
        title: string;
        date: string;
    } | null;
    followUpAppointments: Array<{
        id: string;
        title: string;
        date: string;
        status: string;
    }>;
    case: {
        assignedTo: {
            name: string | null;
        } | null;
    };
}

export function AppointmentListEnhanced() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [showNotesModal, setShowNotesModal] = useState(false);
    const [appointmentToCancel, setAppointmentToCancel] = useState<Appointment | null>(null);
    const [appointmentToReschedule, setAppointmentToReschedule] = useState<Appointment | null>(null);

    useEffect(() => {
        fetchAppointments();
    }, [filter]);

    const fetchAppointments = async () => {
        try {
            const res = await fetch(`/api/patient/appointments?filter=${filter}`);
            if (res.ok) {
                const data = await res.json();
                setAppointments(data.appointments);
            }
        } catch (error) {
            console.error('Error fetching appointments:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleReschedule = async (newDate: string, reason?: string) => {
        if (!appointmentToReschedule) return;

        try {
            const res = await fetch(`/api/patient/appointments/${appointmentToReschedule.id}/reschedule`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ date: newDate, reason }),
            });
            
            if (res.ok) {
                setAppointmentToReschedule(null);
                fetchAppointments();
            } else {
                const error = await res.json();
                throw new Error(error.error || 'Failed to reschedule appointment');
            }
        } catch (error: any) {
            console.error('Error rescheduling:', error);
            throw error;
        }
    };

    const handleCancelClick = (appointment: Appointment) => {
        setAppointmentToCancel(appointment);
    };

    const handleCancelConfirm = async (reason: string) => {
        if (!appointmentToCancel) return;

        try {
            const res = await fetch(`/api/patient/appointments/${appointmentToCancel.id}/cancel`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason }),
            });

            if (res.ok) {
                setAppointmentToCancel(null);
                fetchAppointments();
            } else {
                const error = await res.json();
                throw new Error(error.error || 'Failed to cancel appointment');
            }
        } catch (error) {
            console.error('Error cancelling:', error);
            throw error;
        }
    };

    const handleDownloadCalendar = async (id: string, format: 'google' | 'ical') => {
        try {
            const res = await fetch(`/api/patient/appointments/${id}/calendar?format=${format}`);
            if (format === 'ical') {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `appointment-${id}.ics`;
                a.click();
            } else {
                const data = await res.json();
                window.open(data.url, '_blank');
            }
        } catch (error) {
            console.error('Error downloading calendar:', error);
        }
    };

    const handleScheduleFollowUp = async (id: string) => {
        // This would open a modal to schedule follow-up
        // For now, just show an alert
        alert('Follow-up scheduling feature - to be implemented with calendar modal');
    };

    if (loading) return <div className={styles.loading}>Loading appointments...</div>;

    return (
        <div className={styles.container}>
            <div className={styles.filters}>
                <button
                    onClick={() => setFilter('upcoming')}
                    className={`${styles.filterButton} ${filter === 'upcoming' ? styles.active : ''}`}
                >
                    Upcoming
                </button>
                <button
                    onClick={() => setFilter('past')}
                    className={`${styles.filterButton} ${filter === 'past' ? styles.active : ''}`}
                >
                    Past
                </button>
                <button
                    onClick={() => setFilter('all')}
                    className={`${styles.filterButton} ${filter === 'all' ? styles.active : ''}`}
                >
                    All
                </button>
            </div>

            {appointments.length === 0 ? (
                <div className={styles.empty}>
                    {filter === 'upcoming' 
                        ? 'No upcoming appointments.' 
                        : filter === 'past'
                        ? 'No past appointments.'
                        : 'No appointments found.'}
                </div>
            ) : (
                <div className={styles.list}>
                    {appointments.map((apt) => {
                        const isPast = new Date(apt.date) < new Date();
                        const canReschedule = !isPast && apt.status !== 'CANCELLED' && apt.status !== 'COMPLETED';
                        const canCancel = !isPast && apt.status !== 'CANCELLED' && apt.status !== 'COMPLETED';

                        return (
                            <div key={apt.id} className={styles.appointmentCard}>
                                <div className={styles.header}>
                                    <div>
                                        <h4 className={styles.title}>{apt.title}</h4>
                                        {apt.parentAppointment && (
                                            <div className={styles.followUpBadge}>
                                                Follow-up of: {apt.parentAppointment.title}
                                            </div>
                                        )}
                                    </div>
                                    <span className={`${styles.status} ${styles[apt.status.toLowerCase()]}`}>
                                        {apt.status}
                                    </span>
                                </div>

                                <div className={styles.details}>
                                    <div className={styles.detailItem}>
                                        <Calendar className={styles.icon} />
                                        {new Date(apt.date).toLocaleDateString()}
                                    </div>
                                    <div className={styles.detailItem}>
                                        <Clock className={styles.icon} />
                                        {new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({apt.duration} min)
                                    </div>
                                    {apt.case.assignedTo?.name && (
                                        <div className={styles.detailItem}>
                                            <MapPin className={styles.icon} />
                                            With: {apt.case.assignedTo.name}
                                        </div>
                                    )}
                                </div>

                                {apt.meetingLink && apt.status === 'CONFIRMED' && (
                                    <div className={styles.meetingLink}>
                                        <a
                                            href={apt.meetingLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={styles.videoButton}
                                        >
                                            <Video className={styles.buttonIcon} />
                                            Join {apt.videoCallProvider || 'Meeting'}
                                        </a>
                                    </div>
                                )}

                                {apt.followUpAppointments.length > 0 && (
                                    <div className={styles.followUps}>
                                        <strong>Follow-ups:</strong>
                                        {apt.followUpAppointments.map(fu => (
                                            <span key={fu.id} className={styles.followUpItem}>
                                                {fu.title} - {new Date(fu.date).toLocaleDateString()} ({fu.status})
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className={styles.actions}>
                                    <button
                                        onClick={() => {
                                            setSelectedAppointment(apt);
                                            setShowNotesModal(true);
                                        }}
                                        className={styles.actionButton}
                                    >
                                        <FileText className={styles.buttonIcon} />
                                        Notes
                                    </button>
                                    <button
                                        onClick={() => handleDownloadCalendar(apt.id, 'google')}
                                        className={styles.actionButton}
                                    >
                                        <Calendar className={styles.buttonIcon} />
                                        Add to Google
                                    </button>
                                    <button
                                        onClick={() => handleDownloadCalendar(apt.id, 'ical')}
                                        className={styles.actionButton}
                                    >
                                        <Download className={styles.buttonIcon} />
                                        Download iCal
                                    </button>
                                    {canReschedule && (
                                        <button
                                            onClick={() => setAppointmentToReschedule(apt)}
                                            className={styles.actionButton}
                                        >
                                            <Edit className={styles.buttonIcon} />
                                            Reschedule
                                        </button>
                                    )}
                                    {canCancel && (
                                        <button
                                            onClick={() => handleCancelClick(apt)}
                                            className={`${styles.actionButton} ${styles.cancelButton}`}
                                        >
                                            <X className={styles.buttonIcon} />
                                            Cancel
                                        </button>
                                    )}
                                    {!isPast && apt.status === 'COMPLETED' && (
                                        <button
                                            onClick={() => handleScheduleFollowUp(apt.id)}
                                            className={styles.actionButton}
                                        >
                                            <Plus className={styles.buttonIcon} />
                                            Schedule Follow-up
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {showNotesModal && selectedAppointment && (
                <AppointmentNotesModal
                    appointment={selectedAppointment}
                    onClose={() => {
                        setShowNotesModal(false);
                        setSelectedAppointment(null);
                    }}
                    onSave={fetchAppointments}
                />
            )}

            {appointmentToCancel && (
                <AppointmentCancelModal
                    appointment={appointmentToCancel}
                    onCancel={() => setAppointmentToCancel(null)}
                    onConfirm={handleCancelConfirm}
                />
            )}

            {appointmentToReschedule && (
                <AppointmentRescheduleModal
                    appointment={appointmentToReschedule}
                    onClose={() => setAppointmentToReschedule(null)}
                    onConfirm={handleReschedule}
                />
            )}
        </div>
    );
}

function AppointmentNotesModal({ appointment, onClose, onSave }: { appointment: Appointment; onClose: () => void; onSave: () => void }) {
    const [preNotes, setPreNotes] = useState(appointment.preAppointmentNotes || '');
    const [postNotes, setPostNotes] = useState(appointment.postAppointmentNotes || '');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/patient/appointments/${appointment.id}/notes`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    preAppointmentNotes: preNotes,
                    postAppointmentNotes: postNotes,
                }),
            });
            if (res.ok) {
                onSave();
                onClose();
            }
        } catch (error) {
            console.error('Error saving notes:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <h3>Appointment Notes</h3>
                <div className={styles.notesSection}>
                    <label>Pre-Appointment Notes</label>
                    <textarea
                        value={preNotes}
                        onChange={(e) => setPreNotes(e.target.value)}
                        placeholder="Add notes before the appointment..."
                        rows={4}
                    />
                </div>
                <div className={styles.notesSection}>
                    <label>Post-Appointment Notes</label>
                    <textarea
                        value={postNotes}
                        onChange={(e) => setPostNotes(e.target.value)}
                        placeholder="Add notes after the appointment..."
                        rows={4}
                    />
                </div>
                <div className={styles.modalActions}>
                    <button onClick={onClose} className={styles.cancelButton}>Cancel</button>
                    <button onClick={handleSave} disabled={loading} className={styles.saveButton}>
                        {loading ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>
        </div>
    );
}

