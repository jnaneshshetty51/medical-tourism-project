'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { patientNavLinks } from '@/lib/patientNav';
import { TrendingUp, DollarSign, Calendar, MessageSquare, FileText, Activity, BarChart3, PieChart } from 'lucide-react';

interface AnalyticsData {
    overview: {
        totalCases: number;
        activeCases: number;
        totalSpent: number;
        totalMessages: number;
        totalDocuments: number;
        totalAppointments: number;
    };
    caseStatusDistribution: Array<{ status: string; count: number }>;
    paymentHistory: Array<{ month: string; amount: number; count: number }>;
    communicationActivity: Array<{ date: string; messages: number; appointments: number }>;
    documentActivity: Array<{ month: string; uploads: number; downloads: number }>;
    treatmentTypes: Array<{ type: string; count: number }>;
    monthlyTrends: Array<{ month: string; cases: number; payments: number; messages: number }>;
}

export default function PatientAnalytics() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated') {
            fetchAnalytics();
        }
    }, [status, router, timeRange]);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/patient/analytics?range=${timeRange}`);
            if (!res.ok) {
                throw new Error('Failed to fetch analytics');
            }
            const analyticsData = await res.json();
            setData(analyticsData);
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (status === 'loading' || loading) {
        return (
            <DashboardLayout navLinks={patientNavLinks} title="Analytics">
                <div className="text-center py-12 text-gray-500">Loading analytics...</div>
            </DashboardLayout>
        );
    }

    if (!data) {
        return (
            <DashboardLayout navLinks={patientNavLinks} title="Analytics">
                <div className="text-center py-12 text-gray-500">Unable to load analytics data.</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout navLinks={patientNavLinks} title="Analytics">
            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
                        <p className="text-gray-500">Insights into your medical journey with AstraVeda</p>
                    </div>
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value as any)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="7d">Last 7 days</option>
                        <option value="30d">Last 30 days</option>
                        <option value="90d">Last 90 days</option>
                        <option value="all">All time</option>
                    </select>
                </div>

                {/* Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <MetricCard
                        title="Total Cases"
                        value={data.overview.totalCases}
                        icon={<Activity className="w-6 h-6" />}
                        color="blue"
                        subtitle={`${data.overview.activeCases} active`}
                    />
                    <MetricCard
                        title="Total Spent"
                        value={`$${data.overview.totalSpent.toLocaleString()}`}
                        icon={<DollarSign className="w-6 h-6" />}
                        color="green"
                        subtitle="All payments"
                    />
                    <MetricCard
                        title="Messages"
                        value={data.overview.totalMessages}
                        icon={<MessageSquare className="w-6 h-6" />}
                        color="purple"
                        subtitle="Total conversations"
                    />
                    <MetricCard
                        title="Documents"
                        value={data.overview.totalDocuments}
                        icon={<FileText className="w-6 h-6" />}
                        color="orange"
                        subtitle="Uploaded files"
                    />
                    <MetricCard
                        title="Appointments"
                        value={data.overview.totalAppointments}
                        icon={<Calendar className="w-6 h-6" />}
                        color="indigo"
                        subtitle="Scheduled meetings"
                    />
                    <MetricCard
                        title="Active Cases"
                        value={data.overview.activeCases}
                        icon={<TrendingUp className="w-6 h-6" />}
                        color="teal"
                        subtitle="In progress"
                    />
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Case Status Distribution */}
                    <ChartCard title="Case Status Distribution" icon={<PieChart className="w-5 h-5" />}>
                        <div className="space-y-3">
                            {data.caseStatusDistribution.map((item) => (
                                <div key={item.status} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{
                                                backgroundColor: getStatusColor(item.status),
                                            }}
                                        />
                                        <span className="text-sm font-medium text-gray-700">
                                            {item.status.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                    <span className="text-sm font-semibold text-gray-900">{item.count}</span>
                                </div>
                            ))}
                        </div>
                    </ChartCard>

                    {/* Treatment Types */}
                    <ChartCard title="Treatment Types" icon={<BarChart3 className="w-5 h-5" />}>
                        <div className="space-y-3">
                            {data.treatmentTypes.length > 0 ? (
                                data.treatmentTypes.map((item) => (
                                    <div key={item.type} className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-gray-700">{item.type}</span>
                                        <span className="text-sm font-semibold text-gray-900">{item.count}</span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500">No treatment data available</p>
                            )}
                        </div>
                    </ChartCard>

                    {/* Payment History */}
                    <ChartCard title="Payment History" icon={<DollarSign className="w-5 h-5" />}>
                        <div className="space-y-3">
                            {data.paymentHistory.length > 0 ? (
                                data.paymentHistory.slice(-6).map((item) => (
                                    <div key={item.month} className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-gray-700">{item.month}</span>
                                        <div className="text-right">
                                            <div className="text-sm font-semibold text-gray-900">
                                                ${item.amount.toLocaleString()}
                                            </div>
                                            <div className="text-xs text-gray-500">{item.count} payments</div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500">No payment data available</p>
                            )}
                        </div>
                    </ChartCard>

                    {/* Communication Activity */}
                    <ChartCard title="Communication Activity" icon={<MessageSquare className="w-5 h-5" />}>
                        <div className="space-y-3">
                            {data.communicationActivity.length > 0 ? (
                                data.communicationActivity.slice(-7).map((item) => (
                                    <div key={item.date} className="flex items-center justify-between">
                                        <span className="text-sm font-medium text-gray-700">
                                            {new Date(item.date).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                            })}
                                        </span>
                                        <div className="flex gap-4 text-sm">
                                            <span className="text-gray-600">
                                                {item.messages} messages
                                            </span>
                                            <span className="text-gray-600">
                                                {item.appointments} appointments
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500">No communication data available</p>
                            )}
                        </div>
                    </ChartCard>
                </div>

                {/* Monthly Trends */}
                <ChartCard title="Monthly Trends" icon={<TrendingUp className="w-5 h-5" />}>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Month</th>
                                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Cases</th>
                                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Payments</th>
                                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Messages</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.monthlyTrends.length > 0 ? (
                                    data.monthlyTrends.slice(-12).map((item) => (
                                        <tr key={item.month} className="border-b border-gray-100">
                                            <td className="py-3 px-4 text-sm text-gray-700">{item.month}</td>
                                            <td className="py-3 px-4 text-sm text-right text-gray-900">{item.cases}</td>
                                            <td className="py-3 px-4 text-sm text-right text-gray-900">{item.payments}</td>
                                            <td className="py-3 px-4 text-sm text-right text-gray-900">{item.messages}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="py-8 text-center text-sm text-gray-500">
                                            No trend data available
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </ChartCard>
            </div>
        </DashboardLayout>
    );
}

function MetricCard({
    title,
    value,
    icon,
    color,
    subtitle,
}: {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
    subtitle?: string;
}) {
    const colorClasses = {
        blue: 'bg-blue-50 text-blue-600',
        green: 'bg-green-50 text-green-600',
        purple: 'bg-purple-50 text-purple-600',
        orange: 'bg-orange-50 text-orange-600',
        indigo: 'bg-indigo-50 text-indigo-600',
        teal: 'bg-teal-50 text-teal-600',
    };

    return (
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
                    {icon}
                </div>
            </div>
            <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">{title}</h3>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
            </div>
        </div>
    );
}

function ChartCard({
    title,
    icon,
    children,
}: {
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
                {icon}
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            </div>
            {children}
        </div>
    );
}

function getStatusColor(status: string): string {
    const colors: Record<string, string> = {
        NEW: '#3b82f6',
        QUOTE_SHARED: '#8b5cf6',
        IN_PROGRESS: '#10b981',
        PAYMENT_PENDING: '#f59e0b',
        CLOSED: '#6b7280',
        COMPLETED: '#10b981',
    };
    return colors[status] || '#6b7280';
}

