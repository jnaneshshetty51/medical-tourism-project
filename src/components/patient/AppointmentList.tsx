'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, Video, MapPin } from 'lucide-react';

interface Appointment {
    id: string;
    title: string;
    date: string;
    type: string;
    status: string;
    meetingLink: string | null;
    case: {
        assignedTo: {
            name: string | null;
        } | null;
    };
}

export function AppointmentList() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const res = await fetch('/api/patient/appointments');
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

    if (loading) return <div className="text-gray-500">Loading appointments...</div>;

    if (appointments.length === 0) {
        return <div className="text-gray-500 italic">No upcoming appointments.</div>;
    }

    return (
        <div className="space-y-4">
            {appointments.map((apt) => (
                <div key={apt.id} className="bg-white border rounded-lg p-4 shadow-sm flex justify-between items-center">
                    <div>
                        <h4 className="font-semibold text-gray-900">{apt.title}</h4>
                        <div className="text-sm text-gray-500 mt-1 flex items-center gap-4">
                            <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {new Date(apt.date).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <span className="flex items-center gap-1">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${apt.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                                        apt.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                            'bg-gray-100 text-gray-800'
                                    }`}>
                                    {apt.status}
                                </span>
                            </span>
                        </div>
                        {apt.case.assignedTo?.name && (
                            <div className="text-sm text-gray-500 mt-1">
                                With: {apt.case.assignedTo.name}
                            </div>
                        )}
                    </div>

                    {apt.meetingLink && apt.status === 'CONFIRMED' && (
                        <a
                            href={apt.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark"
                        >
                            <Video className="w-4 h-4" />
                            Join
                        </a>
                    )}
                </div>
            ))}
        </div>
    );
}
