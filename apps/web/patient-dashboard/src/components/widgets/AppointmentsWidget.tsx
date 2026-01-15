'use client';

import { Calendar, Clock } from 'lucide-react';
import { DashboardWidget } from './DashboardWidget';
import { Appointment } from '@/lib/api/dashboard';
import { format, parseISO, isToday, isTomorrow } from 'date-fns';

interface AppointmentsWidgetProps {
  appointments: Appointment[];
  onClick?: () => void;
}

export function AppointmentsWidget({ appointments, onClick }: AppointmentsWidgetProps) {
  const upcomingAppointments = appointments.filter((apt) => apt.status === 'UPCOMING').slice(0, 2);
  const count = appointments.filter((apt) => apt.status === 'UPCOMING').length;

  const formatDate = (dateString: string) => {
    const date = parseISO(dateString);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'MMM dd');
  };

  return (
    <DashboardWidget
      title="Upcoming Appointments"
      icon={Calendar}
      iconColor="text-blue-600"
      badge={count > 0 ? count : undefined}
      href="/appointments"
      onClick={onClick}
    >
      {upcomingAppointments.length === 0 ? (
        <p className="text-sm text-gray-500">No upcoming appointments</p>
      ) : (
        <div className="space-y-3">
          {upcomingAppointments.map((apt) => (
            <div key={apt.id} className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{apt.doctorName}</p>
                <p className="text-xs text-gray-500">{apt.hospitalName}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Clock className="h-3 w-3 text-gray-400" />
                  <span className="text-xs text-gray-600">
                    {formatDate(apt.date)} at {apt.time}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardWidget>
  );
}
