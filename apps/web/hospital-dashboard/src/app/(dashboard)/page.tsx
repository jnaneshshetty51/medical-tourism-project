'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/lib/api/dashboard';
import { LayoutDashboard, FolderOpen, FileText, DollarSign, TrendingUp, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['hospital-dashboard'],
    queryFn: () => dashboardService.getDashboard(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4">
        <p className="text-red-800">Error loading dashboard. Please try again.</p>
      </div>
    );
  }

  const stats = data?.stats || {
    totalCases: 0,
    activeCases: 0,
    pendingQuotes: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    conversionRate: 0,
    averageQuoteValue: 0,
  };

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
      icon: FolderOpen,
      color: 'bg-green-500',
      href: '/cases?status=active',
    },
    {
      name: 'Pending Quotes',
      value: stats.pendingQuotes,
      icon: FileText,
      color: 'bg-yellow-500',
      href: '/quotes?status=pending',
    },
    {
      name: 'Total Revenue',
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-purple-500',
      href: '/finance',
    },
    {
      name: 'Monthly Revenue',
      value: `$${stats.monthlyRevenue.toLocaleString()}`,
      icon: TrendingUp,
      color: 'bg-indigo-500',
      href: '/finance',
    },
    {
      name: 'Conversion Rate',
      value: `${stats.conversionRate.toFixed(1)}%`,
      icon: TrendingUp,
      color: 'bg-pink-500',
      href: '/analytics',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">Overview of your hospital operations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <Link
            key={stat.name}
            href={stat.href}
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition"
          >
            <div className="p-5">
              <div className="flex items-center">
                <div className={`flex-shrink-0 ${stat.color} rounded-md p-3`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
                    <dd className="text-lg font-semibold text-gray-900">{stat.value}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Cases */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Cases</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {data?.recentCases && data.recentCases.length > 0 ? (
              data.recentCases.map((caseItem) => (
                <Link
                  key={caseItem.id}
                  href={`/cases/${caseItem.id}`}
                  className="block px-6 py-4 hover:bg-gray-50 transition"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {caseItem.patient.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {caseItem.treatmentType || 'Treatment'}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        caseItem.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {caseItem.status}
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="px-6 py-8 text-center text-gray-500">No recent cases</div>
            )}
          </div>
        </div>

        {/* Pending Quotes */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Pending Quotes</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {data?.pendingQuotes && data.pendingQuotes.length > 0 ? (
              data.pendingQuotes.map((quote) => (
                <Link
                  key={quote.id}
                  href={`/quotes/${quote.id}`}
                  className="block px-6 py-4 hover:bg-gray-50 transition"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {quote.case.patient.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {quote.case.treatmentType || 'Treatment'}
                      </p>
                      {quote.costMin && quote.costMax && (
                        <p className="text-xs text-gray-400 mt-1">
                          ${quote.costMin.toLocaleString()} - ${quote.costMax.toLocaleString()}
                        </p>
                      )}
                    </div>
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                      {quote.status}
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="px-6 py-8 text-center text-gray-500">No pending quotes</div>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Appointments */}
      {data?.upcomingAppointments && data.upcomingAppointments.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Appointments</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {data.upcomingAppointments.map((appointment) => (
              <Link
                key={appointment.id}
                href={`/appointments/${appointment.id}`}
                className="block px-6 py-4 hover:bg-gray-50 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {appointment.case.patient.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(`${appointment.date}T${appointment.time}`), 'MMM dd, yyyy h:mm a')}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                    {appointment.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
