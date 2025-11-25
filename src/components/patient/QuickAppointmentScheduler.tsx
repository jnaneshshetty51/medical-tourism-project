'use client';

import { useEffect, useMemo, useState } from 'react';
import AppointmentCalendar from './AppointmentCalendar';
import styles from './QuickAppointmentScheduler.module.css';
import { Video } from 'lucide-react';
import { generateVideoCallLink, type VideoCallProvider } from '@/lib/videoCall';

interface CaseOption {
    id: string;
    treatmentType: string | null;
    destinationCity: string | null;
}

interface QuickAppointmentSchedulerProps {
    cases: CaseOption[];
    onScheduled: () => void;
}

interface TimeSlot {
    id: string;
    startTime: string;
    endTime: string;
    duration: number;
    isAvailable: boolean;
}

export function QuickAppointmentScheduler({ cases, onScheduled }: QuickAppointmentSchedulerProps) {
    const [selectedCaseId, setSelectedCaseId] = useState('');
    const [title, setTitle] = useState('');
    const [type, setType] = useState('CONSULTATION');
    const [mode, setMode] = useState<'slots' | 'manual'>('slots');
    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
    const [selectedSlotId, setSelectedSlotId] = useState('');
    const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [manualDate, setManualDate] = useState('');
    const [manualTime, setManualTime] = useState('');
    const [description, setDescription] = useState('');
    const [videoProvider, setVideoProvider] = useState<VideoCallProvider>('JITSI');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const primaryCaseId = useMemo(() => cases[0]?.id ?? '', [cases]);

    useEffect(() => {
        if (!selectedCaseId && primaryCaseId) {
            setSelectedCaseId(primaryCaseId);
        }
    }, [primaryCaseId, selectedCaseId]);

    useEffect(() => {
        if (!selectedDate || mode !== 'slots') return;
        const controller = new AbortController();
        const fetchSlots = async () => {
            setSlotsLoading(true);
            try {
                const dateParam = selectedDate.toISOString().split('T')[0];
                const res = await fetch(`/api/patient/appointments/available-slots?date=${dateParam}`, {
                    signal: controller.signal,
                });
                if (res.ok) {
                    const data = await res.json();
                    setAvailableSlots(data.slots || []);
                }
            } catch (error) {
                if ((error as any).name !== 'AbortError') {
                    console.error('Failed to load slots', error);
                    setError('Unable to load slots for this date');
                }
            } finally {
                setSlotsLoading(false);
            }
        };

        fetchSlots();
        return () => controller.abort();
    }, [selectedDate, mode]);

    const currentCaseLabel = useMemo(() => {
        const target = cases.find((item) => item.id === selectedCaseId);
        if (!target) return 'Select case';
        return `${target.treatmentType || 'Treatment'} — ${target.destinationCity || 'Destination'}`;
    }, [cases, selectedCaseId]);

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!selectedCaseId) {
            setError('Please select a case.');
            return;
        }

        setSubmitting(true);
        setError(null);

        try {
            let appointmentDate: Date | null = null;
            let timeSlotId: string | undefined;

            if (mode === 'slots') {
                if (!selectedDate || !selectedSlotId) {
                    throw new Error('Select a date and time slot.');
                }
                const slot = availableSlots.find((item) => item.id === selectedSlotId);
                if (!slot) {
                    throw new Error('Selected slot is no longer available.');
                }
                appointmentDate = new Date(selectedDate);
                const [hours, minutes] = slot.startTime.split(':').map((value) => parseInt(value, 10));
                appointmentDate.setHours(hours, minutes, 0, 0);
                timeSlotId = slot.id;
            } else {
                if (!manualDate || !manualTime) {
                    throw new Error('Choose a date and time.');
                }
                appointmentDate = new Date(`${manualDate}T${manualTime}`);
            }

            let meetingLink: string | undefined;
            if (['CONSULTATION', 'FOLLOW_UP'].includes(type)) {
                meetingLink = generateVideoCallLink({
                    provider: videoProvider,
                    title: title || 'Consultation',
                    date: appointmentDate,
                    duration: 30,
                    caseId: selectedCaseId,
                });
            }

            const res = await fetch('/api/patient/appointments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    caseId: selectedCaseId,
                    title: title || `Appointment on ${appointmentDate.toLocaleDateString()}`,
                    date: appointmentDate.toISOString(),
                    type,
                    description,
                    meetingLink,
                    timeSlotId,
                }),
            });

            if (!res.ok) {
                const payload = await res.json().catch(() => ({}));
                throw new Error(payload.error || 'Failed to schedule appointment');
            }

            setTitle('');
            setDescription('');
            setSelectedSlotId('');
            setManualDate('');
            setManualTime('');
            onScheduled();
        } catch (error: any) {
            setError(error.message || 'Unable to schedule appointment');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className={styles.wrapper}>
            <div className={styles.header}>
                <div>
                    <p className={styles.label}>Quick Booking</p>
                    <h3 className={styles.title}>Schedule with the care team</h3>
                    <p className={styles.subtitle}>Pick a date from the calendar or request a custom time.</p>
                </div>
                <div className={styles.casePicker}>
                    <label htmlFor="case-picker">Case</label>
                    <select
                        id="case-picker"
                        value={selectedCaseId}
                        onChange={(event) => setSelectedCaseId(event.target.value)}
                    >
                        {cases.map((caseOption) => (
                            <option key={caseOption.id} value={caseOption.id}>
                                {caseOption.treatmentType || 'Treatment'} • {caseOption.destinationCity || 'Destination'}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className={styles.grid}>
                <div className={styles.calendarPanel}>
                    <AppointmentCalendar
                        selectedDate={selectedDate}
                        onDateSelect={(date) => {
                            setSelectedDate(date);
                            setSelectedSlotId('');
                        }}
                        onTimeSlotSelect={(slotId) => setSelectedSlotId(slotId)}
                        availableSlots={mode === 'slots' ? availableSlots : []}
                        loading={slotsLoading}
                    />
                </div>
                <form className={styles.formPanel} onSubmit={handleSubmit}>
                    <div className={styles.formGroup}>
                        <label>Case</label>
                        <p className={styles.caseSummary}>{currentCaseLabel}</p>
                    </div>
                    <div className={styles.formGroup}>
                        <label>Purpose</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            placeholder="Follow-up consultation, physiotherapy..."
                        />
                    </div>
                    <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                            <label>Appointment Type</label>
                            <select value={type} onChange={(event) => setType(event.target.value)}>
                                <option value="CONSULTATION">Consultation</option>
                                <option value="FOLLOW_UP">Follow-up</option>
                                <option value="SURGERY">Procedure</option>
                                <option value="OTHER">Other</option>
                            </select>
                        </div>
                        {['CONSULTATION', 'FOLLOW_UP'].includes(type) && (
                            <div className={styles.formGroup}>
                                <label>Video Provider</label>
                                <select value={videoProvider} onChange={(event) => setVideoProvider(event.target.value as VideoCallProvider)}>
                                    <option value="JITSI">Jitsi</option>
                                    <option value="GOOGLE_MEET">Google Meet</option>
                                    <option value="ZOOM">Zoom</option>
                                </select>
                            </div>
                        )}
                    </div>

                    <div className={styles.modeSwitch}>
                        <button
                            type="button"
                            className={mode === 'slots' ? styles.modeActive : ''}
                            onClick={() => setMode('slots')}
                        >
                            Use Available Slots
                        </button>
                        <button
                            type="button"
                            className={mode === 'manual' ? styles.modeActive : ''}
                            onClick={() => setMode('manual')}
                        >
                            Request Custom Time
                        </button>
                    </div>

                    {mode === 'manual' && (
                        <div className={styles.formRow}>
                            <div className={styles.formGroup}>
                                <label>Date</label>
                                <input type="date" value={manualDate} onChange={(event) => setManualDate(event.target.value)} />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Time</label>
                                <input type="time" value={manualTime} onChange={(event) => setManualTime(event.target.value)} />
                            </div>
                        </div>
                    )}

                    <div className={styles.formGroup}>
                        <label>Notes for care team</label>
                        <textarea
                            rows={4}
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            placeholder="Share symptoms, preferred doctor, interpreter needs..."
                        />
                    </div>

                    {error && <p className={styles.error}>{error}</p>}

                    <button type="submit" disabled={submitting} className={styles.submitButton}>
                        {submitting ? 'Booking...' : 'Confirm Appointment'}
                    </button>
                    <p className={styles.helperText}>
                        <Video className={styles.helperIcon} />
                        Video links are generated automatically for consultations and follow-ups.
                    </p>
                </form>
            </div>
        </section>
    );
}

