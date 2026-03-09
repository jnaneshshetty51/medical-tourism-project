'use client';

import { useEffect, useState } from 'react';
import { BarChart2, Users, Briefcase, TrendingUp, AlertCircle, DollarSign } from 'lucide-react';

interface ChartPoint { date: string; value: number }
interface ChartData { period: string; revenue: ChartPoint[]; users: ChartPoint[]; cases: ChartPoint[] }

const PERIODS = [
    { label: '7 Days', value: '7d' },
    { label: '30 Days', value: '30d' },
    { label: '90 Days', value: '90d' },
];

function sum(pts: ChartPoint[]) {
    return pts.reduce((a, b) => a + b.value, 0);
}

export default function AdminReportsPage() {
    const [chartData, setChartData] = useState<ChartData | null>(null);
    const [period, setPeriod] = useState('7d');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError('');
            try {
                const res = await fetch(`/api/admin/dashboard/charts?period=${period}`);
                if (!res.ok) throw new Error('Failed to fetch report data');
                setChartData(await res.json());
            } catch (err: any) {
                setError(err.message || 'Failed to load reports');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [period]);

    const maxRevenue = chartData ? Math.max(...chartData.revenue.map(p => p.value), 1) : 1;
    const maxUsers = chartData ? Math.max(...chartData.users.map(p => p.value), 1) : 1;
    const maxCases = chartData ? Math.max(...chartData.cases.map(p => p.value), 1) : 1;

    return (
        <div className="space-y-6">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
                    <p className="text-slate-500 mt-1">System-wide performance and growth metrics</p>
                </div>
                <div className="p-3 bg-amber-50 rounded-lg">
                    <BarChart2 size={24} className="text-amber-600" />
                </div>
            </header>

            <div className="flex gap-2">
                {PERIODS.map(p => (
                    <button key={p.value} onClick={() => setPeriod(p.value)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${period === p.value ? 'bg-blue-600 text-white' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                        {p.label}
                    </button>
                ))}
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2">
                    <AlertCircle size={18} />
                    {error}
                    <button onClick={() => setPeriod(p => p)} className="ml-auto text-sm underline">Retry</button>
                </div>
            )}

            {loading ? (
                <div className="flex justify-center py-16">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                </div>
            ) : chartData && (
                <>
                    {/* Summary cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-green-50 rounded-lg"><DollarSign size={20} className="text-green-600" /></div>
                                <span className="text-slate-500 text-sm font-medium">Total Revenue</span>
                            </div>
                            <p className="text-2xl font-bold text-slate-900">${sum(chartData.revenue).toLocaleString()}</p>
                            <p className="text-xs text-slate-400 mt-1">Last {period}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-blue-50 rounded-lg"><Users size={20} className="text-blue-600" /></div>
                                <span className="text-slate-500 text-sm font-medium">New Users</span>
                            </div>
                            <p className="text-2xl font-bold text-slate-900">{sum(chartData.users).toLocaleString()}</p>
                            <p className="text-xs text-slate-400 mt-1">Last {period}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 bg-indigo-50 rounded-lg"><Briefcase size={20} className="text-indigo-600" /></div>
                                <span className="text-slate-500 text-sm font-medium">New Cases</span>
                            </div>
                            <p className="text-2xl font-bold text-slate-900">{sum(chartData.cases).toLocaleString()}</p>
                            <p className="text-xs text-slate-400 mt-1">Last {period}</p>
                        </div>
                    </div>

                    {/* Revenue chart */}
                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                        <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                            <TrendingUp size={18} className="text-green-600" /> Revenue (USD)
                        </h3>
                        <div className="flex items-end gap-1 h-40">
                            {chartData.revenue.map((pt, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                    <div
                                        className="w-full bg-green-500 rounded-t-sm opacity-80 hover:opacity-100 transition-opacity"
                                        style={{ height: `${Math.max(4, (pt.value / maxRevenue) * 128)}px` }}
                                        title={`$${pt.value.toLocaleString()}`}
                                    />
                                    <span className="text-xs text-slate-400 rotate-45 origin-left whitespace-nowrap">
                                        {pt.date.slice(5)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Users + Cases charts side by side */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                                <Users size={18} className="text-blue-600" /> New User Registrations
                            </h3>
                            <div className="flex items-end gap-1 h-32">
                                {chartData.users.map((pt, i) => (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                        <div
                                            className="w-full bg-blue-500 rounded-t-sm opacity-80 hover:opacity-100 transition-opacity"
                                            style={{ height: `${Math.max(4, (pt.value / maxUsers) * 96)}px` }}
                                            title={`${pt.value} users`}
                                        />
                                        <span className="text-xs text-slate-400 rotate-45 origin-left whitespace-nowrap">
                                            {pt.date.slice(5)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                                <Briefcase size={18} className="text-indigo-600" /> New Cases Created
                            </h3>
                            <div className="flex items-end gap-1 h-32">
                                {chartData.cases.map((pt, i) => (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                        <div
                                            className="w-full bg-indigo-500 rounded-t-sm opacity-80 hover:opacity-100 transition-opacity"
                                            style={{ height: `${Math.max(4, (pt.value / maxCases) * 96)}px` }}
                                            title={`${pt.value} cases`}
                                        />
                                        <span className="text-xs text-slate-400 rotate-45 origin-left whitespace-nowrap">
                                            {pt.date.slice(5)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
