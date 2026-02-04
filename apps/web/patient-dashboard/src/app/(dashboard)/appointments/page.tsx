'use client';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { appointmentsService } from '@/lib/api/appointments';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { Calendar, Clock, Video, MapPin, User, Eye } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

export default function AppointmentsPage() {
  const [filter, setFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-appointments', filter],
    queryFn: () => appointmentsService.getAll(filter),
    retry: 2,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Appointments</h1>
          <TableSkeleton rows={5} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Appointments</h1>
          <ErrorDisplay
            error={error instanceof Error ? error : new Error(String(error))}
            onRetry={() => refetch()}
            title="Failed to load appointments"
          />
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
            <p className="mt-1 text-sm text-gray-600">Manage your medical appointments</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('upcoming')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === 'upcoming'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Upcoming
            </button>
            <button
              onClick={() => setFilter('past')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === 'past'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Past
            </button>
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              All
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {data?.appointments && data.appointments.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {data.appointments.map((appointment) => (
                <div key={appointment.id} className="p-6 hover:bg-gray-50 transition">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {appointment.title}
                        </h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(appointment.status)}`}>
                          {appointment.status}
                        </span>
                      </div>
                      {appointment.description && (
                        <p className="text-gray-600 mb-4">{appointment.description}</p>
                      )}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-500" />
                          <div>
                            <p className="text-gray-500">Date & Time</p>
                            <p className="font-medium text-gray-900">
                              {format(new Date(appointment.date), 'MMM dd, yyyy h:mm a')}
                            </p>
                          </div>
                        </div>
                        {appointment.duration && (
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-gray-500" />
                            <div>
                              <p className="text-gray-500">Duration</p>
                              <p className="font-medium text-gray-900">{appointment.duration} min</p>
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-500" />
                          <div>
                            <p className="text-gray-500">Type</p>
                            <p className="font-medium text-gray-900">{appointment.type}</p>
                          </div>
                        </div>
                        {appointment.meetingLink && (
                          <div className="flex items-center gap-2">
                            <Video className="h-4 w-4 text-gray-500" />
                            <a
                              href={appointment.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-700 font-medium"
                            >
                              Join Meeting
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                    <Link
                      href={`/appointments/${appointment.id}`}
                      className="ml-4 text-blue-600 hover:text-blue-700"
                      title="View Details"
                    >
                      <Eye className="h-5 w-5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No appointments found</p>
              <p className="text-sm text-gray-500 mt-2">
                {filter === 'upcoming' ? 'You have no upcoming appointments' : 'No appointments in this category'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
