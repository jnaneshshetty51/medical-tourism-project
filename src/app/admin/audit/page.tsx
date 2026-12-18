'use client';

import { useEffect, useState } from 'react';
import { Search, Shield, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';

interface AuditLog {
    id: string;
    action: string;
    category: string;
    userId: string;
    userName: string;
    userEmail: string;
    userRole: string;
    timestamp: string;
    ipAddress?: string;
    resourceType?: string;
    resourceId?: string;
    success: boolean;
    errorMessage?: string;
}

const CATEGORIES = ['', 'AUTHENTICATION', 'CASE_MANAGEMENT', 'FINANCIAL', 'DATA_ACCESS', 'SYSTEM'];
const CATEGORY_COLORS: Record<string, string> = {
    AUTHENTICATION: 'bg-blue-50 text-blue-700',
    CASE_MANAGEMENT: 'bg-indigo-50 text-indigo-700',
    FINANCIAL: 'bg-green-50 text-green-700',
    DATA_ACCESS: 'bg-amber-50 text-amber-700',
    SYSTEM: 'bg-slate-100 text-slate-700',
};

export default function AdminAuditPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const pageSize = 20;

    useEffect(() => {
        const fetchLogs = async () => {
            setLoading(true);
            setError('');
            try {
                const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
                if (search) params.set('search', search);
                if (categoryFilter) params.set('category', categoryFilter);
                const res = await fetch(`/api/admin/audit-logs?${params}`);
                if (!res.ok) throw new Error('Failed to fetch audit logs');
                const data = await res.json();
                setLogs(data.logs);
                setTotal(data.total);
            } catch (err: any) {
                setError(err.message || 'Failed to load audit logs');
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, [page, search, categoryFilter]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setPage(1);
        setSearch(searchInput);
    };

    const totalPages = Math.ceil(total / pageSize);

    return (
        <div className="space-y-6">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Audit Logs</h1>
                    <p className="text-slate-500 mt-1">Security and administrative action history</p>
                </div>
                <div className="p-3 bg-slate-100 rounded-lg">
                    <Shield size={24} className="text-slate-600" />
                </div>
            </header>

            <div className="flex gap-3 flex-wrap">
                <form onSubmit={handleSearch} className="flex gap-2 flex-1">
                    <div className="relative flex-1 min-w-48">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Search actions, resources..."
                            aria-label="Search audit logs" value={searchInput}
                            onChange={e => setSearchInput(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                        Search
                    </button>
                </form>
                <select
                    aria-label="Audit category" value={categoryFilter}
                    onChange={e => { setCategoryFilter(e.target.value); setPage(1); }}
                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    {CATEGORIES.map(c => (
                        <option key={c} value={c}>{c || 'All Categories'}</option>
                    ))}
                </select>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {loading ? (
                <div className="flex justify-center py-16">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                </div>
            ) : (
                <>
                    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Time</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Action</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Category</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">User</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">IP</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Result</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {logs.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="text-center py-10 text-slate-400">No audit logs found</td>
                                    </tr>
                                ) : logs.map(log => (
                                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-3 text-slate-500 text-xs whitespace-nowrap">
                                            {new Date(log.timestamp).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-3">
                                            <div className="font-mono text-xs text-slate-700">{log.action}</div>
                                            {log.resourceType && (
                                                <div className="text-xs text-slate-400">{log.resourceType} {log.resourceId?.slice(0, 8)}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-3">
                                            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[log.category] || 'bg-slate-100 text-slate-700'}`}>
                                                {log.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3">
                                            <div className="text-slate-700">{log.userName}</div>
                                            <div className="text-xs text-slate-400">{log.userRole}</div>
                                        </td>
                                        <td className="px-6 py-3 text-slate-500 text-xs">{log.ipAddress || '—'}</td>
                                        <td className="px-6 py-3">
                                            {log.success ? (
                                                <CheckCircle2 size={16} className="text-green-500" />
                                            ) : (
                                                <XCircle size={16} className="text-red-500" title={log.errorMessage} />
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500">Page {page} of {totalPages} ({total} total)</span>
                            <div className="flex gap-2">
                                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                                    className="px-3 py-1.5 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50">Previous</button>
                                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                                    className="px-3 py-1.5 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50">Next</button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
