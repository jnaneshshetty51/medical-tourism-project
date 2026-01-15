'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/lib/api/dashboard';
import { useWebSocket } from '@/hooks/useWebSocket';
import { KPICard } from '@/components/dashboard/KPICard';
import { AlertCard } from '@/components/dashboard/AlertCard';
import {
  FolderOpen,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Users,
  Building2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function DashboardPage() {
  // Enable WebSocket for real-time updates
  useWebSocket();

  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardService.getDashboardData(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-danger mx-auto mb-4" />
          <p className="text-gray-600">Error loading dashboard data</p>
        </div>
      </div>
    );
  }

  const kpis = data?.kpis;
  const alerts = data?.alerts || [];

  // Calculate summary KPIs
  const totalActiveCases = kpis?.activeCasesByStage.reduce((sum, stage) => sum + stage.count, 0) || 0;
  const totalRevenue = kpis?.treatmentRevenue.reduce((sum, t) => sum + t.revenue, 0) || 0;
  const conversionRate = kpis?.conversionFunnel.find(f => f.stage === 'Completed')?.percentage || 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Welcome back! Here's what's happening with your platform today.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total Active Cases"
          value={totalActiveCases.toLocaleString()}
          change={12.5}
          changeLabel="vs last month"
          trend="up"
          icon={FolderOpen}
          iconColor="text-primary"
        />
        <KPICard
          title="Total Revenue"
          value={`$${(totalRevenue / 1000000).toFixed(1)}M`}
          change={8.2}
          changeLabel="vs last month"
          trend="up"
          icon={DollarSign}
          iconColor="text-success"
        />
        <KPICard
          title="Conversion Rate"
          value={`${conversionRate.toFixed(1)}%`}
          change={-2.1}
          changeLabel="vs last month"
          trend="down"
          icon={TrendingUp}
          iconColor="text-warning"
        />
        <KPICard
          title="Open Escalations"
          value={kpis?.openEscalations || 0}
          change={-15.3}
          changeLabel="vs last week"
          trend="down"
          icon={AlertTriangle}
          iconColor="text-danger"
        />
      </div>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Real-Time Alerts</h2>
            <a href="/alerts" className="text-sm text-primary hover:underline">
              View All
            </a>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {alerts.map((alert) => (
              <AlertCard key={alert.id} alert={alert} />
            ))}
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Active Cases by Stage */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Cases by Stage</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={kpis?.activeCasesByStage}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="stage" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Conversion Funnel */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversion Funnel</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={kpis?.conversionFunnel}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="stage" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} />
              <Line type="monotone" dataKey="percentage" stroke="#10b981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Country Demand */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Demand by Country</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={kpis?.countryDemand}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ country, percent }) => `${country} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {kpis?.countryDemand.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Treatment Revenue */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue by Treatment</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={kpis?.treatmentRevenue} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="treatment" type="category" width={120} />
              <Tooltip formatter={(value: number) => `$${(value / 1000).toFixed(0)}K`} />
              <Bar dataKey="revenue" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hospital Ranking Table */}
      <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Top Hospitals by Performance</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rank
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hospital
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cases
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {kpis?.hospitalRanking.map((hospital, index) => (
                <tr key={hospital.hospital} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{index + 1}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {hospital.hospital}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{hospital.score}</span>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <span
                            key={i}
                            className={`text-yellow-400 ${
                              i < Math.round(hospital.score) ? 'fill-current' : ''
                            }`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {hospital.cases}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Receivables</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                ${((kpis?.financialSummary.receivables || 0) / 1000000).toFixed(2)}M
              </p>
            </div>
            <div className="rounded-lg bg-green-100 p-3">
              <DollarSign className="h-6 w-6 text-success" />
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Payables</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                ${((kpis?.financialSummary.payables || 0) / 1000000).toFixed(2)}M
              </p>
            </div>
            <div className="rounded-lg bg-red-100 p-3">
              <DollarSign className="h-6 w-6 text-danger" />
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Net Position</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                ${((kpis?.financialSummary.netPosition || 0) / 1000000).toFixed(2)}M
              </p>
            </div>
            <div className="rounded-lg bg-blue-100 p-3">
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
