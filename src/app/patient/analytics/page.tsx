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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h1 style={{
                            fontSize: '2rem',
                            fontWeight: '700',
                            color: 'var(--premium-text-primary)',
                            marginBottom: '0.5rem',
                            lineHeight: '1.2',
                            letterSpacing: '-0.02em'
                        }}>Analytics Dashboard</h1>
                        <p style={{
                            color: 'var(--premium-text-secondary)',
                            fontSize: '0.9375rem',
                            lineHeight: '1.6'
                        }}>Insights into your medical journey with AstraVeda Global Care</p>
                    </div>
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value as any)}
                        style={{
                            padding: '0.625rem 1rem',
                            border: '1px solid var(--premium-primary-border)',
                            borderRadius: '6px',
                            fontSize: '0.875rem',
                            background: 'var(--premium-bg-primary)',
                            color: 'var(--premium-text-primary)',
                            transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                        onFocus={(e) => {
                            e.target.style.borderColor = 'var(--premium-primary)';
                            e.target.style.boxShadow = '0 0 0 3px var(--premium-primary-subtle)';
                        }}
                        onBlur={(e) => {
                            e.target.style.borderColor = 'var(--premium-primary-border)';
                            e.target.style.boxShadow = 'none';
                        }}
                    >
                        <option value="7d">Last 7 days</option>
                        <option value="30d">Last 30 days</option>
                        <option value="90d">Last 90 days</option>
                        <option value="all">All time</option>
                    </select>
                </div>

                {/* Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3" style={{ gap: '1.5rem' }}>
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
                <div className="grid grid-cols-1 lg:grid-cols-2" style={{ gap: '1.5rem' }}>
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
        <div style={{
            background: 'var(--premium-bg-primary)',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
            border: '1px solid var(--premium-primary-border)',
            padding: '1rem 1.25rem',
            transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)'
        }}
        onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.08)';
            e.currentTarget.style.borderColor = 'var(--premium-primary-border-hover)';
            e.currentTarget.style.transform = 'translateY(-1px)';
        }}
        onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.05)';
            e.currentTarget.style.borderColor = 'var(--premium-primary-border)';
            e.currentTarget.style.transform = 'translateY(0)';
        }}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div className={`p-3 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
                    {icon}
                </div>
            </div>
            <div>
                <h3 style={{
                    fontSize: '0.75rem',
                    fontWeight: '500',
                    color: 'var(--premium-text-tertiary)',
                    marginBottom: '0.25rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                }}>{title}</h3>
                <p style={{
                    fontSize: '1.75rem',
                    fontWeight: '700',
                    color: 'var(--premium-text-primary)',
                    lineHeight: '1.2',
                    letterSpacing: '-0.02em'
                }}>{value}</p>
                {subtitle && <p style={{
                    fontSize: '0.6875rem',
                    color: 'var(--premium-text-muted)',
                    marginTop: '0.25rem'
                }}>{subtitle}</p>}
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
        <div style={{
            background: 'var(--premium-bg-primary)',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
            border: '1px solid var(--premium-primary-border)',
            padding: '1rem 1.25rem',
            transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)'
        }}
        onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 0, 0, 0.08)';
            e.currentTarget.style.borderColor = 'var(--premium-primary-border-hover)';
        }}
        onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.05)';
            e.currentTarget.style.borderColor = 'var(--premium-primary-border)';
        }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                {icon}
                <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: '600',
                    color: 'var(--premium-text-primary)',
                    lineHeight: '1.3'
                }}>{title}</h3>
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

