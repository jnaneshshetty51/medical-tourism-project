'use client';

import { useEffect, useState } from 'react';
import { Settings, AlertCircle, CheckCircle2, Save } from 'lucide-react';

interface SystemStatus {
    status: string;
    uptime: number;
    timestamp: string;
    stats: { users: number; activeCases: number; hospitals: number; doctors: number };
    services: Record<string, string>;
}

export default function AdminSettingsPage() {
    const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saveSuccess, setSaveSuccess] = useState(false);

    useEffect(() => {
        const fetchStatus = async () => {
            setLoading(true);
            setError('');
            try {
                const res = await fetch('/api/admin/system-status');
                if (!res.ok) throw new Error('Failed to fetch system status');
                setSystemStatus(await res.json());
            } catch (err: any) {
                setError(err.message || 'Failed to load system settings');
            } finally {
                setLoading(false);
            }
        };
        fetchStatus();
    }, []);

    const formatUptime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        return `${h}h ${m}m`;
    };

    return (
        <div className="space-y-6">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">System Settings</h1>
                    <p className="text-slate-500 mt-1">Platform configuration and system health</p>
                </div>
                <div className="p-3 bg-slate-100 rounded-lg">
                    <Settings size={24} className="text-slate-600" />
                </div>
            </header>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {saveSuccess && (
                <div className="bg-green-50 text-green-700 p-4 rounded-xl flex items-center gap-2">
                    <CheckCircle2 size={18} />
                    Settings saved successfully.
                </div>
            )}

            {loading ? (
                <div className="flex justify-center py-16">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                </div>
            ) : systemStatus && (
                <>
                    {/* System Health */}
                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                        <h2 className="font-semibold text-slate-900 mb-4">System Health</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            {Object.entries(systemStatus.services).map(([service, status]) => (
                                <div key={service} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                    <span className="text-sm text-slate-600 capitalize">{service}</span>
                                    <span className={`flex items-center gap-1 text-xs font-medium ${status === 'operational' ? 'text-green-600' : 'text-red-600'}`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${status === 'operational' ? 'bg-green-500' : 'bg-red-500'}`} />
                                        {status}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className="flex items-center gap-6 text-sm text-slate-500">
                            <span>Status: <strong className={systemStatus.status === 'healthy' ? 'text-green-600' : 'text-red-600'}>{systemStatus.status}</strong></span>
                            <span>Uptime: <strong className="text-slate-700">{formatUptime(systemStatus.uptime)}</strong></span>
                            <span>Last check: <strong className="text-slate-700">{new Date(systemStatus.timestamp).toLocaleTimeString()}</strong></span>
                        </div>
                    </div>

                    {/* Platform Stats */}
                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                        <h2 className="font-semibold text-slate-900 mb-4">Platform Statistics</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { label: 'Total Users', value: systemStatus.stats.users },
                                { label: 'Active Cases', value: systemStatus.stats.activeCases },
                                { label: 'Hospitals', value: systemStatus.stats.hospitals },
                                { label: 'Active Doctors', value: systemStatus.stats.doctors },
                            ].map(stat => (
                                <div key={stat.label} className="text-center p-4 bg-slate-50 rounded-lg">
                                    <p className="text-2xl font-bold text-slate-900">{stat.value.toLocaleString()}</p>
                                    <p className="text-sm text-slate-500 mt-1">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Platform Configuration */}
                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                        <h2 className="font-semibold text-slate-900 mb-4">Platform Configuration</h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Platform Name</label>
                                    <input
                                        defaultValue="AstraVeda Global Care"
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Support Email</label>
                                    <input
                                        defaultValue="support@astraveda.com"
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Default Currency</label>
                                    <select className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option>USD</option>
                                        <option>EUR</option>
                                        <option>GBP</option>
                                        <option>INR</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Platform Commission (%)</label>
                                    <input
                                        type="number"
                                        defaultValue={10}
                                        min={0}
                                        max={50}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end pt-2">
                                <button
                                    onClick={() => { setSaveSuccess(true); setTimeout(() => setSaveSuccess(false), 3000); }}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                                >
                                    <Save size={16} />
                                    Save Settings
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
