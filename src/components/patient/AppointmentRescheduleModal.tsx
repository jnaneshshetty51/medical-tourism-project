'use client';

import { useState } from 'react';
import { X, Calendar, Clock } from 'lucide-react';

interface AppointmentRescheduleModalProps {
    appointment: {
        id: string;
        title: string;
        date: string;
        duration: number;
    };
    onClose: () => void;
    onConfirm: (newDate: string, reason?: string) => Promise<void>;
}

export function AppointmentRescheduleModal({ appointment, onClose, onConfirm }: AppointmentRescheduleModalProps) {
    const [newDate, setNewDate] = useState('');
    const [newTime, setNewTime] = useState('');
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!newDate || !newTime) {
            setError('Please select both date and time');
            setLoading(false);
            return;
        }

        try {
            // Combine date and time
            const dateTimeString = `${newDate}T${newTime}:00`;
            const newDateTime = new Date(dateTimeString);

            // Validate future date
            if (newDateTime <= new Date()) {
                setError('Please select a future date and time');
                setLoading(false);
                return;
            }

            await onConfirm(dateTimeString, reason || undefined);
            onClose();
        } catch (err: any) {
            setError(err.message || 'Failed to reschedule appointment');
        } finally {
            setLoading(false);
        }
    };

    // Set default date/time to current appointment
    const currentDate = new Date(appointment.date);
    const defaultDate = currentDate.toISOString().split('T')[0];
    const defaultTime = currentDate.toTimeString().slice(0, 5);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center p-6 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900">Reschedule Appointment</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6">
                    <div className="mb-4">
                        <div className="bg-gray-50 rounded-lg p-4 mb-4">
                            <h3 className="font-semibold text-gray-900 mb-2">Current Appointment</h3>
                            <p className="text-sm text-gray-600">
                                <strong>Title:</strong> {appointment.title}
                            </p>
                            <p className="text-sm text-gray-600">
                                <strong>Date:</strong> {currentDate.toLocaleDateString()}
                            </p>
                            <p className="text-sm text-gray-600">
                                <strong>Time:</strong> {currentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Calendar className="inline w-4 h-4 mr-1" />
                            New Date
                        </label>
                        <input
                            type="date"
                            value={newDate || defaultDate}
                            onChange={(e) => setNewDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-primary-light"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Clock className="inline w-4 h-4 mr-1" />
                            New Time
                        </label>
                        <input
                            type="time"
                            value={newTime || defaultTime}
                            onChange={(e) => setNewTime(e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-primary-light"
                        />
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Reason for Rescheduling (Optional)
                        </label>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Please provide a reason for rescheduling..."
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-primary-light"
                        />
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Rescheduling...' : 'Reschedule Appointment'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

