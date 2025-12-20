'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, User, AlertCircle } from 'lucide-react';
import EmptyState from '@/components/dashboard/EmptyState';

interface Booking {
    id: string;
    startTime: string;
    endTime: string;
    patientName?: string;
    procedureType?: string;
    surgeon?: {
        name: string;
    };
    hasConflict: boolean;
}

export default function ScheduleWidget() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSchedule = async () => {
            try {
                const today = new Date().toISOString().split('T')[0];
                const res = await fetch(`/api/hospital/bookings?startDate=${today}&endDate=${today}`);
                if (res.ok) {
                    const data = await res.json();

                    // Client-side sorting by start time just to be safe
                    const sorted = (data.bookings || []).sort((a: Booking, b: Booking) =>
                        a.startTime.localeCompare(b.startTime)
                    );
                    setBookings(sorted);
                }
            } catch (error) {
                console.error('Error fetching schedule:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSchedule();
    }, []);

    if (loading) {
        return (
            <div className="bg-white rounded-lg shadow p-6 h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    Today's Schedule
                </h3>
                <a href="/hospital/calendar" className="text-sm text-blue-600 hover:underline">View Calendar</a>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3">
                {bookings.length === 0 ? (
                    <div className="h-full flex items-center justify-center py-4">
                        <EmptyState
                            icon={<Calendar size={32} className="text-gray-400" />}
                            title="No Bookings Today"
                            description="You have no scheduled appointments or procedures for today. Bookings will appear here once cases are confirmed and scheduled."
                            action={{
                                label: "View Calendar",
                                href: "/hospital/calendar",
                                icon: <Calendar size={16} />,
                            }}
                            variant="info"
                        />
                    </div>
                ) : (
                    bookings.map((booking) => (
                        <div key={booking.id} className={`border-l-4 rounded-r-lg p-3 hover:bg-gray-50 transition-colors ${booking.hasConflict ? 'border-red-500 bg-red-50' : 'border-blue-500 border-gray-100 border'}`}>
                            <div className="flex justify-between items-start mb-1">
                                <span className="flex items-center gap-1 font-mono text-sm font-semibold text-gray-700">
                                    <Clock className="w-3 h-3" />
                                    {booking.startTime} - {booking.endTime}
                                </span>
                                {booking.hasConflict && (
                                    <span className="flex items-center gap-1 text-xs text-red-600 font-bold">
                                        <AlertCircle className="w-3 h-3" />
                                        Conflict
                                    </span>
                                )}
                            </div>

                            <h4 className="font-semibold text-gray-900 text-sm">{booking.patientName || 'Reserved Slot'}</h4>
                            <div className="text-xs text-gray-600 mt-1">
                                {booking.procedureType && <span className="block">{booking.procedureType}</span>}
                                {booking.surgeon && (
                                    <span className="flex items-center gap-1 mt-1 text-gray-500">
                                        <User className="w-3 h-3" />
                                        Dr. {booking.surgeon.name}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
