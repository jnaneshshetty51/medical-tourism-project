'use client';

import { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface AppointmentCancelModalProps {
    appointment: {
        id: string;
        title: string;
        date: string;
    };
    onCancel: () => void;
    onConfirm: (reason: string) => Promise<void>;
}

export function AppointmentCancelModal({
    appointment,
    onCancel,
    onConfirm,
}: AppointmentCancelModalProps) {
    const [reason, setReason] = useState('');
    const [cancelling, setCancelling] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setCancelling(true);
        setError(null);

        try {
            await onConfirm(reason);
            // Modal will be closed by parent
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to cancel appointment');
            setCancelling(false);
        }
    };

    const appointmentDate = new Date(appointment.date);
    const formattedDate = appointmentDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
    const formattedTime = appointmentDate.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
    });

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-red-100 rounded-full">
                                <AlertTriangle className="w-5 h-5 text-red-600" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Cancel Appointment</h2>
                        </div>
                        <button
                            onClick={onCancel}
                            className="p-1 text-gray-400 hover:text-gray-600"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                        <p className="font-medium text-gray-900 mb-1">{appointment.title}</p>
                        <p className="text-sm text-gray-600">{formattedDate}</p>
                        <p className="text-sm text-gray-600">{formattedTime}</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Reason for Cancellation (Optional)
                            </label>
                            <textarea
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="e.g., Schedule conflict, Need to reschedule, etc."
                                rows={4}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Providing a reason helps us improve our service
                            </p>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        )}

                        <div className="flex gap-3 pt-4">
                            <button
                                type="button"
                                onClick={onCancel}
                                disabled={cancelling}
                                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                            >
                                Keep Appointment
                            </button>
                            <button
                                type="submit"
                                disabled={cancelling}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                            >
                                {cancelling ? 'Cancelling...' : 'Cancel Appointment'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

