'use client';

import { useState, useEffect } from 'react';
import { Calendar, Video, MapPin, Clock } from 'lucide-react';
import EmptyState from '@/components/dashboard/EmptyState';

interface Appointment {
    id: string;
    title: string;
    date: string;
    type: string;
    meetingLink?: string;
    parentAppointment?: {
        title: string;
    };
    case: {
        assignedTo: {
            name: string;
        };
    };
}

export default function AppointmentWidget() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const res = await fetch('/api/patient/appointments?filter=upcoming');
                if (res.ok) {
                    const data = await res.json();
                    // Take only top 2
                    setAppointments(data.appointments?.slice(0, 2) || []);
                }
            } catch (error) {
                console.error('Error fetching appointments:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchAppointments();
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
                    Upcoming Appointments
                </h3>
                <a href="/patient/appointments" className="text-sm text-blue-600 hover:underline">View All</a>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3">
                {appointments.length === 0 ? (
                    <div className="h-full flex items-center justify-center py-4">
                        <EmptyState
                            icon={<Calendar size={32} className="text-gray-400" />}
                            title="No Appointments Scheduled"
                            description="Upcoming appointments and consultations will appear here. Schedule appointments from case detail pages or contact your care team to book a consultation."
                            action={{
                                label: "View All Appointments",
                                href: "/patient/appointments",
                                icon: <Calendar size={16} />,
                            }}
                            variant="info"
                        />
                    </div>
                ) : (
                    appointments.map((apt) => (
                        <div key={apt.id} className="border border-gray-100 rounded-lg p-3 hover:bg-gray-50 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h4 className="font-medium text-gray-900 text-sm line-clamp-1">{apt.title}</h4>
                                    <p className="text-xs text-blue-600 font-medium">{apt.type}</p>
                                </div>
                                <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                    {new Date(apt.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                </div>
                            </div>

                            <div className="flex items-center gap-3 text-xs text-gray-600 mt-2">
                                <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {new Date(apt.date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                {apt.meetingLink ? (
                                    <span className="flex items-center gap-1 text-green-600">
                                        <Video className="w-3 h-3" />
                                        Online
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1">
                                        <MapPin className="w-3 h-3" />
                                        In-person
                                    </span>
                                )}
                            </div>

                            {apt.meetingLink && (
                                <a
                                    href={apt.meetingLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-3 block w-full text-center bg-blue-50 text-blue-600 text-xs py-1.5 rounded hover:bg-blue-100 transition-colors font-medium"
                                >
                                    Join Meeting
                                </a>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
