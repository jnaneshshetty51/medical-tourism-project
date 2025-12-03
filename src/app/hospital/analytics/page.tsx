'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { Download, Filter, Calendar, FileText, Settings, X, Plus, Trash2, TrendingUp, BarChart3, PieChart as PieChartIcon, Sparkles, ChevronRight, Activity, DollarSign, Users, CheckCircle } from 'lucide-react';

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
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
                <div className="p-6 max-w-7xl mx-auto space-y-6">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gradient-to-br from-primary to-primary-light rounded-xl shadow-lg">
                                <BarChart3 className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Analytics Dashboard</h1>
                                <p className="text-gray-600 mt-1">Hospital performance metrics and insights</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`group flex items-center gap-2 px-4 py-2.5 border rounded-xl font-medium transition-all ${
                                    showFilters
                                        ? 'bg-gradient-to-r from-primary to-primary-light text-white border-primary shadow-md'
                                        : 'border-gray-300 hover:bg-gray-50 text-gray-700'
                                }`}
                            >
                                <Filter className="w-4 h-4" />
                                Filters
                                {showFilters && <Sparkles className="w-3 h-3 animate-pulse" />}
                            </button>
                            <button
                                onClick={() => setShowReportBuilder(!showReportBuilder)}
                                className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 text-gray-700 font-medium transition-all"
                            >
                                <Settings className="w-4 h-4" />
                                Custom Report
                            </button>
                            <button
                                onClick={() => setShowScheduledReports(!showScheduledReports)}
                                className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 text-gray-700 font-medium transition-all"
                            >
                                <Calendar className="w-4 h-4" />
                                Scheduled
                            </button>
                            <div className="relative" id="export-dropdown">
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        const dropdown = document.getElementById('export-menu');
                                        if (dropdown) {
                                            dropdown.classList.toggle('hidden');
                                        }
                                    }}
                                    className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl hover:shadow-lg font-medium transition-all hover:scale-105"
                                >
                                    <Download className="w-4 h-4" />
                                    Export
                                </button>
                                <div id="export-menu" className="hidden absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-200 z-10 overflow-hidden">
                                    <div className="py-1">
                                        <button
                                            onClick={() => {
                                                handleExport('csv', 'summary');
                                                document.getElementById('export-menu')?.classList.add('hidden');
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition-colors"
                                        >
                                            <FileText className="w-4 h-4" />
                                            Export Summary (CSV)
                                        </button>
                                        <button
                                            onClick={() => {
                                                handleExport('csv', 'detailed');
                                                document.getElementById('export-menu')?.classList.add('hidden');
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition-colors"
                                        >
                                            <FileText className="w-4 h-4" />
                                            Export Detailed (CSV)
                                        </button>
                                        <button
                                            onClick={() => {
                                                handleExport('csv', 'custom');
                                                document.getElementById('export-menu')?.classList.add('hidden');
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition-colors"
                                        >
                                            <FileText className="w-4 h-4" />
                                            Export Quotes (CSV)
                                        </button>
                                        <button
                                            onClick={() => {
                                                handleExport('json', 'summary');
                                                document.getElementById('export-menu')?.classList.add('hidden');
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition-colors"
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
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 animate-slideDown">
                            <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <Filter className="w-5 h-5 text-primary" />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900">Date Range Filter</h3>
                                </div>
                                <button
                                    onClick={() => setShowFilters(false)}
                                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Start Date
                                    </label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="date"
                                            value={filters.startDate}
                                            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        End Date
                                    </label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="date"
                                            value={filters.endDate}
                                            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                        />
                                    </div>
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
                                        className="w-full px-4 py-2.5 bg-gradient-to-r from-gray-100 to-gray-50 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition-all"
                                    >
                                        Last 6 Months
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Custom Report Builder */}
                    {showReportBuilder && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-slideDown">
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-primary/10 rounded-lg">
                                        <Settings className="w-5 h-5 text-primary" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900">Create Custom Report</h3>
                                </div>
                                <button
                                    onClick={() => setShowReportBuilder(false)}
                                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Report Name
                                    </label>
                                    <input
                                        type="text"
                                        value={newReport.name}
                                        onChange={(e) => setNewReport({ ...newReport, name: e.target.value })}
                                        placeholder="e.g., Monthly Summary Report"
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Report Type
                                        </label>
                                        <select
                                            value={newReport.reportType}
                                            onChange={(e) => setNewReport({ ...newReport, reportType: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                        >
                                            <option value="summary">Summary</option>
                                            <option value="detailed">Detailed</option>
                                            <option value="custom">Custom (Quotes)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Format
                                        </label>
                                        <select
                                            value={newReport.format}
                                            onChange={(e) => setNewReport({ ...newReport, format: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                        >
                                            <option value="csv">CSV</option>
                                            <option value="json">JSON</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Frequency
                                        </label>
                                        <select
                                            value={newReport.frequency}
                                            onChange={(e) => setNewReport({ ...newReport, frequency: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                        >
                                            <option value="daily">Daily</option>
                                            <option value="weekly">Weekly</option>
                                            <option value="monthly">Monthly</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            value={newReport.email}
                                            onChange={(e) => setNewReport({ ...newReport, email: e.target.value })}
                                            placeholder="report@example.com"
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                        />
                                    </div>
                                </div>
                                <button
                                    onClick={handleCreateScheduledReport}
                                    disabled={!newReport.name || !newReport.email}
                                    className="w-full px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all hover:scale-105"
                                >
                                    Create Scheduled Report
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Scheduled Reports */}
                    {showScheduledReports && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-slideDown">
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-50 rounded-lg">
                                        <Calendar className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900">Scheduled Reports</h3>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => {
                                            setShowReportBuilder(true);
                                            setShowScheduledReports(false);
                                        }}
                                        className="flex items-center gap-2 px-4 py-2 text-sm bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:shadow-lg font-medium transition-all hover:scale-105"
                                    >
                                        <Plus className="w-4 h-4" />
                                        New Report
                                    </button>
                                    <button
                                        onClick={() => setShowScheduledReports(false)}
                                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            {scheduledReports.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="p-4 bg-gray-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                                        <Calendar className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <p className="text-gray-500 font-medium mb-2">No scheduled reports</p>
                                    <p className="text-sm text-gray-400 mb-4">Create one to get started with automated reporting</p>
                                    <button
                                        onClick={() => {
                                            setShowReportBuilder(true);
                                            setShowScheduledReports(false);
                                        }}
                                        className="px-4 py-2 text-primary hover:text-primary-dark font-medium"
                                    >
                                        Create Report →
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {scheduledReports.map((report) => (
                                        <div key={report.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h4 className="font-semibold text-gray-900">{report.name}</h4>
                                                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded">
                                                        {report.frequency}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600 mb-1">
                                                    {report.reportType} • {report.format.toUpperCase()}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    Next run: {report.nextRun ? new Date(report.nextRun).toLocaleString() : 'N/A'}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteScheduledReport(report.id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-4"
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
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="p-3 bg-blue-50 rounded-lg">
                                        <Users className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <TrendingUp className="w-5 h-5 text-green-500" />
                                </div>
                                <p className="text-sm text-gray-600 font-medium mb-1">Total Cases</p>
                                <p className="text-3xl font-bold text-gray-900">{analytics.summary.totalCases}</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="p-3 bg-green-50 rounded-lg">
                                        <FileText className="w-5 h-5 text-green-600" />
                                    </div>
                                    <TrendingUp className="w-5 h-5 text-green-500" />
                                </div>
                                <p className="text-sm text-gray-600 font-medium mb-1">Total Quotes</p>
                                <p className="text-3xl font-bold text-gray-900">{analytics.summary.totalQuotes}</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="p-3 bg-yellow-50 rounded-lg">
                                        <CheckCircle className="w-5 h-5 text-yellow-600" />
                                    </div>
                                    <Activity className="w-5 h-5 text-blue-500" />
                                </div>
                                <p className="text-sm text-gray-600 font-medium mb-1">Conversion Rate</p>
                                <p className="text-3xl font-bold text-gray-900">
                                    {analytics.summary.quoteConversionRate}%
                                </p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="p-3 bg-purple-50 rounded-lg">
                                        <DollarSign className="w-5 h-5 text-purple-600" />
                                    </div>
                                    <TrendingUp className="w-5 h-5 text-green-500" />
                                </div>
                                <p className="text-sm text-gray-600 font-medium mb-1">Total Revenue</p>
                                <p className="text-3xl font-bold text-gray-900">
                                    ${analytics.summary.totalRevenue.toLocaleString()}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Timeline Chart */}
                    {analytics.timeline && analytics.timeline.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-50 rounded-lg">
                                        <Activity className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Cases Over Time</h2>
                                </div>
                            </div>
                            <div className="h-[350px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={analytics.timeline}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                        <XAxis dataKey="date" stroke="#6b7280" />
                                        <YAxis stroke="#6b7280" />
                                        <Tooltip 
                                            contentStyle={{ 
                                                backgroundColor: 'white', 
                                                border: '1px solid #e5e7eb',
                                                borderRadius: '8px',
                                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                            }} 
                                        />
                                        <Legend />
                                        <Line 
                                            type="monotone" 
                                            dataKey="count" 
                                            stroke="#11766e" 
                                            strokeWidth={3}
                                            dot={{ fill: '#11766e', r: 4 }}
                                            activeDot={{ r: 6 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {/* Patient Countries */}
                    {analytics.patientCountries && analytics.patientCountries.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-50 rounded-lg">
                                        <BarChart3 className="w-5 h-5 text-green-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Patients by Country</h2>
                                </div>
                            </div>
                            <div className="h-[350px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={analytics.patientCountries} layout="vertical">
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                        <XAxis type="number" stroke="#6b7280" />
                                        <YAxis dataKey="name" type="category" width={120} stroke="#6b7280" />
                                        <Tooltip 
                                            contentStyle={{ 
                                                backgroundColor: 'white', 
                                                border: '1px solid #e5e7eb',
                                                borderRadius: '8px',
                                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                            }} 
                                        />
                                        <Bar dataKey="value" radius={[0, 8, 8, 0]}>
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
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-purple-50 rounded-lg">
                                        <PieChartIcon className="w-5 h-5 text-purple-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Treatment Types</h2>
                                </div>
                            </div>
                            <div className="h-[350px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={analytics.treatmentTypes}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                            outerRadius={120}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {analytics.treatmentTypes.map((entry: any, index: number) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            contentStyle={{ 
                                                backgroundColor: 'white', 
                                                border: '1px solid #e5e7eb',
                                                borderRadius: '8px',
                                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                            }} 
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {/* Status Distribution */}
                    {analytics.statusDistribution && (
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-yellow-50 rounded-lg">
                                        <BarChart3 className="w-5 h-5 text-yellow-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Case Status Distribution</h2>
                                </div>
                            </div>
                            <div className="space-y-3">
                                {Object.entries(analytics.statusDistribution).map(([status, count], index) => {
                                    const percentage = analytics.summary?.totalCases 
                                        ? ((count as number) / analytics.summary.totalCases * 100).toFixed(1)
                                        : '0';
                                    return (
                                        <div key={status} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm font-semibold text-gray-900 capitalize">
                                                        {status.replace('_', ' ')}
                                                    </span>
                                                    <span className="text-sm font-bold text-gray-900">{count as number}</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div 
                                                        className="bg-gradient-to-r from-primary to-primary-light h-2 rounded-full transition-all duration-500"
                                                        style={{ width: `${percentage}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-xs text-gray-500 mt-1">{percentage}%</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}

