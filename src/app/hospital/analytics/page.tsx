'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { Download, Filter, Calendar, FileText, Settings, X, Plus, Trash2 } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function HospitalAnalyticsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [analytics, setAnalytics] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);
    const [showReportBuilder, setShowReportBuilder] = useState(false);
    const [showScheduledReports, setShowScheduledReports] = useState(false);
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        reportType: 'summary',
    });
    const [scheduledReports, setScheduledReports] = useState<any[]>([]);
    const [newReport, setNewReport] = useState({
        name: '',
        reportType: 'summary',
        format: 'csv',
        frequency: 'weekly',
        email: '',
    });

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
            const params = new URLSearchParams();
            if (filters.startDate) params.append('startDate', filters.startDate);
            if (filters.endDate) params.append('endDate', filters.endDate);

            const res = await fetch(`/api/hospital/analytics?${params}`);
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

    useEffect(() => {
        if (status === 'authenticated' && session?.user?.role === 'HOSPITAL') {
            fetchAnalytics();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status, session, filters.startDate, filters.endDate]);

    const handleExport = async (format: 'csv' | 'json', reportType: string = 'summary') => {
        try {
            const params = new URLSearchParams();
            params.append('format', format);
            params.append('reportType', reportType);
            if (filters.startDate) params.append('startDate', filters.startDate);
            if (filters.endDate) params.append('endDate', filters.endDate);

            const res = await fetch(`/api/hospital/analytics/export?${params}`);
            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                
                const contentDisposition = res.headers.get('content-disposition');
                const filename = contentDisposition
                    ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
                    : `analytics-${reportType}-${new Date().toISOString().split('T')[0]}.${format}`;
                
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                alert('Failed to export analytics');
            }
        } catch (error) {
            console.error('Error exporting analytics:', error);
            alert('Failed to export analytics');
        }
    };

    const handleCreateScheduledReport = async () => {
        try {
            const res = await fetch('/api/hospital/analytics/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newReport),
            });

            if (res.ok) {
                const data = await res.json();
                setScheduledReports(prev => [...prev, data.report]);
                setNewReport({
                    name: '',
                    reportType: 'summary',
                    format: 'csv',
                    frequency: 'weekly',
                    email: '',
                });
                setShowReportBuilder(false);
                alert('Scheduled report created successfully');
            } else {
                const error = await res.json();
                alert(error.error || 'Failed to create scheduled report');
            }
        } catch (error) {
            console.error('Error creating scheduled report:', error);
            alert('Failed to create scheduled report');
        }
    };

    const handleDeleteScheduledReport = async (reportId: string) => {
        if (!confirm('Are you sure you want to delete this scheduled report?')) return;

        try {
            const res = await fetch(`/api/hospital/analytics/reports?id=${reportId}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                setScheduledReports(prev => prev.filter(r => r.id !== reportId));
            } else {
                alert('Failed to delete scheduled report');
            }
        } catch (error) {
            console.error('Error deleting scheduled report:', error);
            alert('Failed to delete scheduled report');
        }
    };

    const fetchScheduledReports = async () => {
        try {
            const res = await fetch('/api/hospital/analytics/reports');
            if (res.ok) {
                const data = await res.json();
                setScheduledReports(data.reports || []);
            }
        } catch (error) {
            console.error('Error fetching scheduled reports:', error);
        }
    };

    useEffect(() => {
        if (showScheduledReports) {
            fetchScheduledReports();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showScheduledReports]);

    // Close export dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest('#export-dropdown')) {
                document.getElementById('export-menu')?.classList.add('hidden');
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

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
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
                        <p className="text-gray-500">Hospital performance metrics</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                            <Filter className="w-4 h-4" />
                            Filters
                        </button>
                        <div className="relative">
                            <button
                                onClick={() => setShowReportBuilder(!showReportBuilder)}
                                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                <Settings className="w-4 h-4" />
                                Custom Report
                            </button>
                        </div>
                        <div className="relative">
                            <button
                                onClick={() => setShowScheduledReports(!showScheduledReports)}
                                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                <Calendar className="w-4 h-4" />
                                Scheduled
                            </button>
                        </div>
                        <div className="relative" id="export-dropdown">
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    const dropdown = document.getElementById('export-menu');
                                    if (dropdown) {
                                        dropdown.classList.toggle('hidden');
                                    }
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                <Download className="w-4 h-4" />
                                Export
                            </button>
                            <div id="export-menu" className="hidden absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                                <div className="py-1">
                                    <button
                                        onClick={() => {
                                            handleExport('csv', 'summary');
                                            document.getElementById('export-menu')?.classList.add('hidden');
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                    >
                                        <FileText className="w-4 h-4" />
                                        Export Summary (CSV)
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleExport('csv', 'detailed');
                                            document.getElementById('export-menu')?.classList.add('hidden');
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                    >
                                        <FileText className="w-4 h-4" />
                                        Export Detailed (CSV)
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleExport('csv', 'custom');
                                            document.getElementById('export-menu')?.classList.add('hidden');
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                    >
                                        <FileText className="w-4 h-4" />
                                        Export Quotes (CSV)
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleExport('json', 'summary');
                                            document.getElementById('export-menu')?.classList.add('hidden');
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                    >
                                        <FileText className="w-4 h-4" />
                                        Export Summary (JSON)
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Advanced Filters */}
                {showFilters && (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Date Range Filter</h3>
                            <button
                                onClick={() => setShowFilters(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    value={filters.startDate}
                                    onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    value={filters.endDate}
                                    onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                            <div className="flex items-end">
                                <button
                                    onClick={() => {
                                        const today = new Date();
                                        const sixMonthsAgo = new Date();
                                        sixMonthsAgo.setMonth(today.getMonth() - 6);
                                        setFilters({
                                            ...filters,
                                            startDate: sixMonthsAgo.toISOString().split('T')[0],
                                            endDate: today.toISOString().split('T')[0],
                                        });
                                    }}
                                    className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                                >
                                    Last 6 Months
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Custom Report Builder */}
                {showReportBuilder && (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Create Custom Report</h3>
                            <button
                                onClick={() => setShowReportBuilder(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Report Name
                                </label>
                                <input
                                    type="text"
                                    value={newReport.name}
                                    onChange={(e) => setNewReport({ ...newReport, name: e.target.value })}
                                    placeholder="e.g., Monthly Summary Report"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Report Type
                                    </label>
                                    <select
                                        value={newReport.reportType}
                                        onChange={(e) => setNewReport({ ...newReport, reportType: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="summary">Summary</option>
                                        <option value="detailed">Detailed</option>
                                        <option value="custom">Custom (Quotes)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Format
                                    </label>
                                    <select
                                        value={newReport.format}
                                        onChange={(e) => setNewReport({ ...newReport, format: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="csv">CSV</option>
                                        <option value="json">JSON</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Frequency
                                    </label>
                                    <select
                                        value={newReport.frequency}
                                        onChange={(e) => setNewReport({ ...newReport, frequency: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="daily">Daily</option>
                                        <option value="weekly">Weekly</option>
                                        <option value="monthly">Monthly</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        value={newReport.email}
                                        onChange={(e) => setNewReport({ ...newReport, email: e.target.value })}
                                        placeholder="report@example.com"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            <button
                                onClick={handleCreateScheduledReport}
                                disabled={!newReport.name || !newReport.email}
                                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Create Scheduled Report
                            </button>
                        </div>
                    </div>
                )}

                {/* Scheduled Reports */}
                {showScheduledReports && (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Scheduled Reports</h3>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setShowReportBuilder(true)}
                                    className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    <Plus className="w-4 h-4" />
                                    New Report
                                </button>
                                <button
                                    onClick={() => setShowScheduledReports(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                        {scheduledReports.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">No scheduled reports. Create one to get started.</p>
                        ) : (
                            <div className="space-y-3">
                                {scheduledReports.map((report) => (
                                    <div key={report.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div>
                                            <h4 className="font-medium text-gray-900">{report.name}</h4>
                                            <p className="text-sm text-gray-500">
                                                {report.reportType} • {report.format.toUpperCase()} • {report.frequency}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                Next run: {report.nextRun ? new Date(report.nextRun).toLocaleString() : 'N/A'}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteScheduledReport(report.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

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

