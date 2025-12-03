'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import AppointmentCalendar from './AppointmentCalendar';
import { generateVideoCallLink, type VideoCallProvider } from '@/lib/videoCall';

interface AppointmentRequestModalProps {
    caseId: string;
    isOpen: boolean;
    onClose: () => void;
    onRequestComplete: () => void;
}

type TimeSlot = {
    id: string;
    startTime: string;
    endTime: string;
    duration: number;
    isAvailable: boolean;
};

export function AppointmentRequestModal({ caseId, isOpen, onClose, onRequestComplete }: AppointmentRequestModalProps) {
    const [title, setTitle] = useState('');
    const [type, setType] = useState('CONSULTATION');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedSlotId, setSelectedSlotId] = useState('');
    const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [useManualScheduling, setUseManualScheduling] = useState(false);
    const [manualDate, setManualDate] = useState('');
    const [manualTime, setManualTime] = useState('');
    const [videoProvider, setVideoProvider] = useState<VideoCallProvider>('JITSI');

    useEffect(() => {
        if (isOpen) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            setSelectedDate(today);
            setSelectedSlotId('');
            setAvailableSlots([]);
            setUseManualScheduling(false);
        } else {
            setTitle('');
            setDescription('');
            setManualDate('');
            setManualTime('');
        }
    }, [isOpen]);

    useEffect(() => {
        if (!selectedDate || useManualScheduling) return;
        const controller = new AbortController();
        const loadSlots = async () => {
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
                    console.error('Error fetching slots:', error);
                }
            } finally {
                setSlotsLoading(false);
            }
        };
        loadSlots();
        return () => controller.abort();
    }, [selectedDate, useManualScheduling]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            let appointmentDate: Date | null = null;
            let timeSlotId: string | undefined;

            if (!useManualScheduling) {
                if (!selectedDate || !selectedSlotId) {
                    alert('Please select a date and time slot.');
                    setLoading(false);
                    return;
                }
                const slot = availableSlots.find((s) => s.id === selectedSlotId);
                if (!slot) {
                    alert('Selected time slot is no longer available.');
                    setLoading(false);
                    return;
                }
                appointmentDate = new Date(selectedDate);
                const [hours, minutes] = slot.startTime.split(':').map((value) => parseInt(value, 10));
                appointmentDate.setHours(hours, minutes, 0, 0);
                timeSlotId = slot.id;
            } else {
                if (!manualDate || !manualTime) {
                    alert('Please choose a date and time.');
                    setLoading(false);
                    return;
                }
                appointmentDate = new Date(`${manualDate}T${manualTime}`);
            }

            if (!appointmentDate) {
                alert('Unable to determine appointment time.');
                setLoading(false);
                return;
            }

            let meetingLink: string | undefined;
            if (type === 'CONSULTATION' || type === 'FOLLOW_UP') {
                meetingLink = generateVideoCallLink({
                    provider: videoProvider,
                    title,
                    date: appointmentDate,
                    duration: 30,
                    caseId,
                });
            }

            const res = await fetch('/api/patient/appointments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    caseId,
                    title,
                    date: appointmentDate.toISOString(),
                    type,
                    description,
                    meetingLink,
                    timeSlotId,
                }),
            });

            if (res.ok) {
                onRequestComplete();
                onClose();
            }
        } catch (error) {
            console.error('Error requesting appointment:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-full max-w-3xl relative max-h-[90vh] overflow-y-auto">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
                    <X className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-bold mb-4">Request Appointment</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Title / Purpose</label>
                            <input
                                type="text"
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light"
                                placeholder="e.g. Follow-up Consultation"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Appointment Type</label>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light"
                            >
                                <option value="CONSULTATION">Consultation</option>
                                <option value="FOLLOW_UP">Follow-up</option>
                                <option value="SURGERY">Surgery</option>
                                <option value="OTHER">Other</option>
                            </select>
                        </div>
                    </div>

                    {(type === 'CONSULTATION' || type === 'FOLLOW_UP') && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Video Call Provider</label>
                            <select
                                value={videoProvider}
                                onChange={(e) => setVideoProvider(e.target.value as VideoCallProvider)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light"
                            >
                                <option value="JITSI">Jitsi (Default)</option>
                                <option value="GOOGLE_MEET">Google Meet</option>
                                <option value="ZOOM">Zoom</option>
                            </select>
                        </div>
                    )}

                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <label className="text-sm font-medium text-gray-700">Scheduling Mode:</label>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setUseManualScheduling(false)}
                                    className={`px-3 py-1 rounded-md border ${!useManualScheduling ? 'bg-primary text-white border-primary' : 'border-gray-300 text-gray-700'}`}
                                >
                                    Available Slots
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setUseManualScheduling(true)}
                                    className={`px-3 py-1 rounded-md border ${useManualScheduling ? 'bg-primary text-white border-primary' : 'border-gray-300 text-gray-700'}`}
                                >
                                    Custom Time
                                </button>
                            </div>
                        </div>

                        {useManualScheduling ? (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Date</label>
                                    <input
                                        type="date"
                                        required
                                        value={manualDate}
                                        onChange={(e) => setManualDate(e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Time</label>
                                    <input
                                        type="time"
                                        required
                                        value={manualTime}
                                        onChange={(e) => setManualTime(e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light"
                                    />
                                </div>
                            </div>
                        ) : (
                            <AppointmentCalendar
                                selectedDate={selectedDate}
                                onDateSelect={(date) => {
                                    setSelectedDate(date);
                                    setSelectedSlotId('');
                                }}
                                onTimeSlotSelect={(slotId) => setSelectedSlotId(slotId)}
                                availableSlots={availableSlots}
                                loading={slotsLoading}
                            />
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description (Optional)</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary text-white py-2 rounded hover:bg-primary-dark disabled:opacity-50"
                    >
                        {loading ? 'Submitting...' : 'Request Appointment'}
                    </button>
                </form>
            </div>
        </div>
    );
}
