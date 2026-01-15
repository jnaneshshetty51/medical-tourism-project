'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/lib/api/dashboard';
import { AppointmentsWidget } from '@/components/widgets/AppointmentsWidget';
import { TreatmentStatusWidget } from '@/components/widgets/TreatmentStatusWidget';
import { MessagesWidget } from '@/components/widgets/MessagesWidget';
import { DocumentsWidget } from '@/components/widgets/DocumentsWidget';
import { PaymentsWidget } from '@/components/widgets/PaymentsWidget';
import { TravelWidget } from '@/components/widgets/TravelWidget';
import { User, ActivityIndicator } from 'lucide-react';

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['patient-dashboard'],
    queryFn: () => dashboardService.getDashboardData(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <ActivityIndicator className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">Error loading dashboard data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="mt-1 text-sm text-gray-600">Welcome back! Here's your overview.</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                <User className="h-5 w-5 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Widgets */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Upcoming Appointments */}
          <AppointmentsWidget appointments={data?.upcomingAppointments || []} />

          {/* Treatment Status */}
          <TreatmentStatusWidget treatments={data?.treatmentStatus || []} />

          {/* Messages */}
          <MessagesWidget messages={data?.messages || []} />

          {/* Document Requests */}
          <DocumentsWidget documents={data?.documentRequests || []} />

          {/* Payments Due */}
          <PaymentsWidget payments={data?.paymentsDue || []} />

          {/* Travel Status */}
          <TravelWidget travelStatus={data?.travelStatus || []} />
        </div>
      </div>
    </div>
  );
}
