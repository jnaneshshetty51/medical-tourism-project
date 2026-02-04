'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/lib/api/dashboard';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { DashboardSkeleton } from '@/components/common/LoadingSkeleton';
import { 
  FolderOpen, 
  Clock, 
  CheckCircle, 
  User, 
  Calendar,
  TrendingUp,
  FileText,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['doctor-dashboard'],
    queryFn: () => dashboardService.get(),
    retry: 2,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <DashboardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <ErrorDisplay
            error={error instanceof Error ? error : new Error(String(error))}
            onRetry={() => refetch()}
            title="Failed to load dashboard"
          />
        </div>
      </div>
    );
  }

  const stats = data?.stats || {
    totalCases: 0,
    activeCases: 0,
    pendingOpinions: 0,
    completedCases: 0,
    newCasesPending: 0,
    casesUnderReview: 0,
    opinionsSubmitted: 0,
    revisionsRequested: 0,
    averageResponseTime: '--',
    totalCasesReviewed: 0,
  };

  const recentCases = data?.recentCases || [];
  const todayAppointments = data?.todayAppointments || [];

  const statCards = [
    {
      name: 'Total Cases',
      value: stats.totalCases,
      icon: FolderOpen,
      color: 'bg-blue-500',
      href: '/cases',
    },
    {
      name: 'Active Cases',
      value: stats.activeCases,
      icon: Clock,
      color: 'bg-yellow-500',
      href: '/cases?status=active',
    },
    {
      name: 'Pending Opinions',
      value: stats.pendingOpinions,
      icon: FileText,
      color: 'bg-orange-500',
      href: '/cases?status=pending',
    },
    {
      name: 'Completed Cases',
      value: stats.completedCases,
      icon: CheckCircle,
      color: 'bg-green-500',
      href: '/cases?status=completed',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-600">Overview of your medical cases and appointments</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link
                key={stat.name}
                href={stat.href}
                className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  </div>
                  <div className={`${stat.color} p-3 rounded-lg`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Cases */}
          <div className="bg-white rounded-lg shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Recent Cases</h2>
                <Link href="/cases" className="text-sm text-blue-600 hover:text-blue-700">
                  View all
                </Link>
              </div>
            </div>
            <div className="divide-y divide-gray-200">
              {recentCases.length > 0 ? (
                recentCases.slice(0, 5).map((case_) => (
                  <Link
                    key={case_.id}
                    href={`/cases/${case_.id}`}
                    className="block px-6 py-4 hover:bg-gray-50 transition"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">
                          {case_.treatmentType || 'Medical Case'}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          Patient: {case_.patient.name}
                          {case_.patient.country && ` • ${case_.patient.country}`}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Assigned: {format(new Date(case_.assignedAt), 'MMM dd, yyyy')}
                        </p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        case_.status === 'ACTIVE' || case_.status === 'IN_PROGRESS'
                          ? 'bg-green-100 text-green-800'
                          : case_.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {case_.status}
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="px-6 py-12 text-center">
                  <FolderOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No cases assigned yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Today's Appointments */}
          <div className="bg-white rounded-lg shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Today's Appointments</h2>
                <Link href="/appointments" className="text-sm text-blue-600 hover:text-blue-700">
                  View all
                </Link>
              </div>
            </div>
            <div className="divide-y divide-gray-200">
              {todayAppointments.length > 0 ? (
                todayAppointments.map((appointment) => (
                  <Link
                    key={appointment.id}
                    href={`/appointments/${appointment.id}`}
                    className="block px-6 py-4 hover:bg-gray-50 transition"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{appointment.title}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          Patient: {appointment.patient.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {appointment.time}
                        </p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        appointment.status === 'CONFIRMED'
                          ? 'bg-green-100 text-green-800'
                          : appointment.status === 'PENDING'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {appointment.status}
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="px-6 py-12 text-center">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No appointments today</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Additional Stats */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">New Cases (7 days)</p>
                <p className="text-2xl font-bold text-gray-900">{stats.newCasesPending}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="bg-orange-100 p-3 rounded-lg">
                <FileText className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Under Review</p>
                <p className="text-2xl font-bold text-gray-900">{stats.casesUnderReview}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Opinions Submitted</p>
                <p className="text-2xl font-bold text-gray-900">{stats.opinionsSubmitted}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
