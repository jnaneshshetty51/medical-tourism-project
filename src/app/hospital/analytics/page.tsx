'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function HospitalAnalyticsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [analytics, setAnalytics] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated' && session?.user?.role === 'HOSPITAL') {
            fetchAnalytics();
        } else if (status === 'authenticated') {
            router.push('/');
        }
    }, [status, session, router]);

    const fetchAnalytics = async () => {
        try {
            const res = await fetch('/api/hospital/analytics');
            if (res.ok) {
                const data = await res.json();
                setAnalytics(data);
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    const hospitalNavLinks = [
        { href: '/hospital/dashboard', label: 'Dashboard', icon: '📊' },
        { href: '/hospital/cases', label: 'Cases', icon: '📋' },
        { href: '/hospital/quotes', label: 'Quotes', icon: '💰' },
        { href: '/hospital/documents', label: 'Documents', icon: '📁' },
        { href: '/hospital/messages', label: 'Messages', icon: '💬' },
        { href: '/hospital/analytics', label: 'Analytics', icon: '📈' },
    ];

    if (loading || status === 'loading') {
        return (
            <DashboardLayout navLinks={hospitalNavLinks}>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </DashboardLayout>
        );
    }

    if (!analytics) {
        return (
            <DashboardLayout navLinks={hospitalNavLinks}>
                <div className="p-6">
                    <p className="text-gray-500">No analytics data available</p>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout navLinks={hospitalNavLinks}>
            <div className="p-6 space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
                    <p className="text-gray-500">Hospital performance metrics</p>
                </div>

                {/* Summary Cards */}
                {analytics.summary && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="bg-white p-6 rounded-lg shadow">
                            <p className="text-sm text-gray-500 mb-1">Total Cases</p>
                            <p className="text-2xl font-bold text-gray-900">{analytics.summary.totalCases}</p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow">
                            <p className="text-sm text-gray-500 mb-1">Total Quotes</p>
                            <p className="text-2xl font-bold text-gray-900">{analytics.summary.totalQuotes}</p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow">
                            <p className="text-sm text-gray-500 mb-1">Conversion Rate</p>
                            <p className="text-2xl font-bold text-gray-900">
                                {analytics.summary.quoteConversionRate}%
                            </p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow">
                            <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
                            <p className="text-2xl font-bold text-gray-900">
                                ${analytics.summary.totalRevenue.toLocaleString()}
                            </p>
                        </div>
                    </div>
                )}

                {/* Timeline Chart */}
                {analytics.timeline && analytics.timeline.length > 0 && (
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Cases Over Time</h2>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={analytics.timeline}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Patient Countries */}
                {analytics.patientCountries && analytics.patientCountries.length > 0 && (
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Patients by Country</h2>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analytics.patientCountries} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis type="number" />
                                    <YAxis dataKey="name" type="category" width={100} />
                                    <Tooltip />
                                    <Bar dataKey="value" fill="#2563eb">
                                        {analytics.patientCountries.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Treatment Types */}
                {analytics.treatmentTypes && analytics.treatmentTypes.length > 0 && (
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Treatment Types</h2>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={analytics.treatmentTypes}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={100}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {analytics.treatmentTypes.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Status Distribution */}
                {analytics.statusDistribution && (
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Case Status Distribution</h2>
                        <div className="space-y-2">
                            {Object.entries(analytics.statusDistribution).map(([status, count]) => (
                                <div key={status} className="flex items-center justify-between">
                                    <span className="text-gray-700">{status}</span>
                                    <span className="font-medium text-gray-900">{count as number}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

