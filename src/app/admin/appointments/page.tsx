'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Calendar, Clock, Plus, Trash2, Edit2, Check, X } from 'lucide-react';

interface TimeSlot {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    duration: number;
    isAvailable: boolean;
    staffId?: string | null;
    appointment?: {
        id: string;
        title: string;
        status: string;
    } | null;
}

export default function AdminAppointmentsPage() {
    const [slots, setSlots] = useState<TimeSlot[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingSlot, setEditingSlot] = useState<TimeSlot | null>(null);
    const [dateRange, setDateRange] = useState({
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    });

    // Create form state
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '17:00',
        duration: 30,
        staffId: '',
    });

    useEffect(() => {
        fetchSlots();
    }, [dateRange]);

    const fetchSlots = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                startDate: dateRange.startDate,
                endDate: dateRange.endDate,
            });
            const res = await fetch(`/api/admin/appointments/time-slots?${params}`);
            if (res.ok) {
                const data = await res.json();
                setSlots(data.slots || []);
            }
        } catch (error) {
            console.error('Error fetching slots:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/admin/appointments/time-slots', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setShowCreateModal(false);
                setFormData({
                    date: new Date().toISOString().split('T')[0],
                    startTime: '09:00',
                    endTime: '17:00',
                    duration: 30,
                    staffId: '',
                });
                fetchSlots();
            } else {
                const error = await res.json();
                alert(error.error || 'Failed to create time slots');
            }
        } catch (error) {
            console.error('Error creating slots:', error);
            alert('Failed to create time slots');
        }
    };

    const handleToggleAvailability = async (slot: TimeSlot) => {
        if (slot.appointment) {
            alert('Cannot change availability of slot with an appointment');
            return;
        }

        try {
            const res = await fetch('/api/admin/appointments/time-slots', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: slot.id,
                    isAvailable: !slot.isAvailable,
                }),
            });

            if (res.ok) {
                fetchSlots();
            }
        } catch (error) {
            console.error('Error updating slot:', error);
        }
    };

    const handleDelete = async (slotId: string) => {
        if (!confirm('Are you sure you want to delete this time slot?')) return;

        try {
            const res = await fetch(`/api/admin/appointments/time-slots?id=${slotId}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                fetchSlots();
            } else {
                const error = await res.json();
                alert(error.error || 'Failed to delete time slot');
            }
        } catch (error) {
            console.error('Error deleting slot:', error);
            alert('Failed to delete time slot');
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatTime = (time: string) => {
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    // Group slots by date
    const groupedSlots = slots.reduce((acc, slot) => {
        const date = slot.date.split('T')[0];
        if (!acc[date]) {
            acc[date] = [];
        }
        acc[date].push(slot);
        return acc;
    }, {} as Record<string, TimeSlot[]>);

    return (
        <AdminLayout title="Appointment Time Slots">
            <div className="p-6">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Time Slot Management</h1>
                        <p className="text-gray-500">Manage available appointment time slots</p>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Create Time Slots
                    </button>
                </div>

                {/* Date Range Filter */}
                <div className="mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    <div className="flex items-center gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Start Date
                            </label>
                            <input
                                type="date"
                                value={dateRange.startDate}
                                onChange={(e) =>
                                    setDateRange({ ...dateRange, startDate: e.target.value })
                                }
                                className="rounded-md border-gray-300 shadow-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                End Date
                            </label>
                            <input
                                type="date"
                                value={dateRange.endDate}
                                onChange={(e) =>
                                    setDateRange({ ...dateRange, endDate: e.target.value })
                                }
                                className="rounded-md border-gray-300 shadow-sm"
                            />
                        </div>
                    </div>
                </div>

                {/* Slots List */}
                {loading ? (
                    <div className="text-center py-12 text-gray-500">Loading time slots...</div>
                ) : Object.keys(groupedSlots).length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                        <p>No time slots found for the selected date range.</p>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="mt-4 text-blue-600 hover:text-blue-700"
                        >
                            Create time slots
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {Object.entries(groupedSlots)
                            .sort((a, b) => a[0].localeCompare(b[0]))
                            .map(([date, dateSlots]) => (
                                <div key={date} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                                        <h3 className="font-semibold text-gray-900">
                                            {formatDate(date)}
                                            <span className="ml-2 text-sm font-normal text-gray-500">
                                                ({dateSlots.length} slot{dateSlots.length !== 1 ? 's' : ''})
                                            </span>
                                        </h3>
                                    </div>
                                    <div className="p-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                            {dateSlots.map((slot) => (
                                                <div
                                                    key={slot.id}
                                                    className={`p-3 rounded-lg border ${
                                                        slot.isAvailable
                                                            ? 'border-green-200 bg-green-50'
                                                            : 'border-red-200 bg-red-50'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between mb-2">
                                                        <div className="flex items-center gap-2">
                                                            <Clock className="w-4 h-4 text-gray-500" />
                                                            <span className="font-medium text-gray-900">
                                                                {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            {slot.isAvailable ? (
                                                                <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded">
                                                                    Available
                                                                </span>
                                                            ) : (
                                                                <span className="px-2 py-0.5 text-xs font-medium bg-red-100 text-red-700 rounded">
                                                                    Booked
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {slot.appointment && (
                                                        <div className="text-xs text-gray-600 mb-2">
                                                            Appt: {slot.appointment.title} ({slot.appointment.status})
                                                        </div>
                                                    )}
                                                    <div className="flex items-center gap-2 mt-2">
                                                        <button
                                                            onClick={() => handleToggleAvailability(slot)}
                                                            disabled={!!slot.appointment}
                                                            className={`flex-1 px-2 py-1 text-xs rounded transition-colors ${
                                                                slot.isAvailable
                                                                    ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                                                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                                                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                                                        >
                                                            {slot.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(slot.id)}
                                                            disabled={!!slot.appointment}
                                                            className="p-1 text-red-600 hover:bg-red-50 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                                                            title="Delete slot"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                )}

                {/* Create Modal */}
                {showCreateModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">Create Time Slots</h2>
                            <form onSubmit={handleCreate} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Date
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="w-full rounded-md border-gray-300 shadow-sm"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Start Time
                                        </label>
                                        <input
                                            type="time"
                                            required
                                            value={formData.startTime}
                                            onChange={(e) =>
                                                setFormData({ ...formData, startTime: e.target.value })
                                            }
                                            className="w-full rounded-md border-gray-300 shadow-sm"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            End Time
                                        </label>
                                        <input
                                            type="time"
                                            value={formData.endTime}
                                            onChange={(e) =>
                                                setFormData({ ...formData, endTime: e.target.value })
                                            }
                                            className="w-full rounded-md border-gray-300 shadow-sm"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Duration (minutes)
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="15"
                                        step="15"
                                        value={formData.duration}
                                        onChange={(e) =>
                                            setFormData({ ...formData, duration: parseInt(e.target.value) })
                                        }
                                        className="w-full rounded-md border-gray-300 shadow-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Staff ID (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.staffId}
                                        onChange={(e) => setFormData({ ...formData, staffId: e.target.value })}
                                        placeholder="Leave empty for general slots"
                                        className="w-full rounded-md border-gray-300 shadow-sm"
                                    />
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        Create Slots
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowCreateModal(false)}
                                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

