'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { appointmentsService } from '@/lib/api/appointments';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { CardSkeleton } from '@/components/common/LoadingSkeleton';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Video, 
  MapPin, 
  User,
  CheckCircle,
  XCircle,
  AlertCircle,
  X,
  Ban,
  RefreshCw
} from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

export default function AppointmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const appointmentId = resolvedParams.id;
  const router = useRouter();
  const queryClient = useQueryClient();

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [rescheduleData, setRescheduleData] = useState({
    date: '',
    time: '',
    reason: '',
  });

  const { data: appointment, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-appointment', appointmentId],
    queryFn: () => appointmentsService.getById(appointmentId),
    retry: 2,
  });

  const cancelMutation = useMutation({
    mutationFn: (data: { reason?: string }) => appointmentsService.cancel(appointmentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-appointment', appointmentId] });
      queryClient.invalidateQueries({ queryKey: ['patient-appointments'] });
      setShowCancelModal(false);
      setCancelReason('');
    },
  });

  const rescheduleMutation = useMutation({
    mutationFn: (data: { date: string; timeSlotId?: string; reason?: string }) => 
      appointmentsService.reschedule(appointmentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-appointment', appointmentId] });
      queryClient.invalidateQueries({ queryKey: ['patient-appointments'] });
      setShowRescheduleModal(false);
      setRescheduleData({ date: '', time: '', reason: '' });
    },
  });

  const handleReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleData.date) {
      alert('Please select a new date');
      return;
    }

    // Combine date and time if time is provided
    const dateTime = rescheduleData.time 
      ? `${rescheduleData.date}T${rescheduleData.time}`
      : rescheduleData.date;

    rescheduleMutation.mutate({
      date: dateTime,
      reason: rescheduleData.reason || undefined,
    });
  };

  const handleCancel = (e: React.FormEvent) => {
    e.preventDefault();
    cancelMutation.mutate({
      reason: cancelReason || undefined,
    });
  };

  const canCancel = appointment && ['CONFIRMED', 'PENDING'].includes(appointment.status);
  const canReschedule = appointment && ['CONFIRMED', 'PENDING'].includes(appointment.status);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <ErrorDisplay
            error={error instanceof Error ? error : new Error(String(error))}
            onRetry={() => refetch()}
            title="Failed to load appointment details"
          />
        </div>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <p className="text-gray-600">Appointment not found</p>
            <Link href="/appointments" className="text-blue-600 hover:text-blue-700 mt-4 inline-block">
              ← Back to Appointments
            </Link>
          </div>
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return <CheckCircle className="h-4 w-4" />;
      case 'CANCELLED':
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const appointmentDate = new Date(appointment.date);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Appointments
          </button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{appointment.title}</h1>
              <p className="mt-1 text-sm text-gray-600">Appointment ID: {appointment.id.slice(0, 8)}</p>
            </div>
            <span className={`px-3 py-1 text-sm font-medium rounded-full flex items-center gap-1 ${getStatusColor(appointment.status)}`}>
              {getStatusIcon(appointment.status)}
              {appointment.status}
            </span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Appointment Details */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Appointment Details</h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">Date & Time</p>
                    <p className="font-medium text-gray-900">
                      {format(appointmentDate, 'EEEE, MMMM dd, yyyy')}
                    </p>
                    <p className="text-sm text-gray-600">
                      {format(appointmentDate, 'h:mm a')}
                    </p>
                  </div>
                </div>
                {appointment.duration && (
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Duration</p>
                      <p className="font-medium text-gray-900">{appointment.duration} minutes</p>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <User className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">Type</p>
                    <p className="font-medium text-gray-900">{appointment.type}</p>
                  </div>
                </div>
                {appointment.description && (
                  <div>
                    <p className="text-sm text-gray-500 mb-2">Description</p>
                    <p className="text-gray-700">{appointment.description}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Video Call */}
            {appointment.meetingLink && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Video className="h-5 w-5 text-blue-600" />
                  Video Call
                </h2>
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">
                    Join your video consultation using the link below:
                  </p>
                  <a
                    href={appointment.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    <Video className="h-4 w-4" />
                    Join Video Call
                  </a>
                  {appointment.videoCallProvider && (
                    <p className="text-xs text-gray-500">
                      Provider: {appointment.videoCallProvider}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Case Information */}
            {appointment.case && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Related Case</h2>
                <div className="space-y-2">
                  {appointment.case.assignedTo && (
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">Doctor:</span>
                      <span className="text-sm font-medium text-gray-900">
                        {appointment.case.assignedTo.name}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
              <div className="space-y-2">
                {appointment.status === 'CONFIRMED' && appointment.meetingLink && (
                  <a
                    href={appointment.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition"
                  >
                    <Video className="h-4 w-4" />
                    Join Call
                  </a>
                )}
                {canReschedule && (
                  <button
                    onClick={() => setShowRescheduleModal(true)}
                    className="flex items-center justify-center gap-2 w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Reschedule
                  </button>
                )}
                {canCancel && (
                  <button
                    onClick={() => setShowCancelModal(true)}
                    className="flex items-center justify-center gap-2 w-full px-4 py-2 text-sm font-medium text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition"
                  >
                    <Ban className="h-4 w-4" />
                    Cancel Appointment
                  </button>
                )}
                {appointment.case && (
                  <Link
                    href={`/cases/${appointment.case.id || ''}`}
                    className="flex items-center justify-center gap-2 w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                  >
                    View Case
                  </Link>
                )}
              </div>
            </div>

            {/* Appointment Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Information</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-500">Status</p>
                  <p className="font-medium text-gray-900">{appointment.status}</p>
                </div>
                <div>
                  <p className="text-gray-500">Type</p>
                  <p className="font-medium text-gray-900">{appointment.type}</p>
                </div>
                {appointment.duration && (
                  <div>
                    <p className="text-gray-500">Duration</p>
                    <p className="font-medium text-gray-900">{appointment.duration} min</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Cancel Appointment</h2>
                <button
                  onClick={() => {
                    setShowCancelModal(false);
                    setCancelReason('');
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="text-gray-600 mb-4">
                Are you sure you want to cancel this appointment? This action cannot be undone.
              </p>
              <form onSubmit={handleCancel} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for cancellation (optional)
                  </label>
                  <textarea
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Please let us know why you're cancelling..."
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>
                {cancelMutation.error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-800">
                      {cancelMutation.error instanceof Error ? cancelMutation.error.message : 'Failed to cancel appointment'}
                    </p>
                  </div>
                )}
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCancelModal(false);
                      setCancelReason('');
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                    disabled={cancelMutation.isPending}
                  >
                    Keep Appointment
                  </button>
                  <button
                    type="submit"
                    disabled={cancelMutation.isPending}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Ban className="h-4 w-4" />
                    {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Appointment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">Reschedule Appointment</h2>
                <button
                  onClick={() => {
                    setShowRescheduleModal(false);
                    setRescheduleData({ date: '', time: '', reason: '' });
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleReschedule} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={rescheduleData.date}
                    onChange={(e) => setRescheduleData({ ...rescheduleData, date: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Time (optional)
                  </label>
                  <input
                    type="time"
                    value={rescheduleData.time}
                    onChange={(e) => setRescheduleData({ ...rescheduleData, time: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for rescheduling (optional)
                  </label>
                  <textarea
                    value={rescheduleData.reason}
                    onChange={(e) => setRescheduleData({ ...rescheduleData, reason: e.target.value })}
                    placeholder="Please let us know why you're rescheduling..."
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                {rescheduleMutation.error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-800">
                      {rescheduleMutation.error instanceof Error ? rescheduleMutation.error.message : 'Failed to reschedule appointment'}
                    </p>
                  </div>
                )}
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRescheduleModal(false);
                      setRescheduleData({ date: '', time: '', reason: '' });
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                    disabled={rescheduleMutation.isPending}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={rescheduleMutation.isPending || !rescheduleData.date}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className="h-4 w-4" />
                    {rescheduleMutation.isPending ? 'Rescheduling...' : 'Reschedule'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
