'use client';

import { useEffect, useState } from 'react';
import { Search, Briefcase, AlertCircle } from 'lucide-react';

interface CaseItem {
    id: string;
    referenceNumber: string | null;
    status: string;
    treatmentType: string | null;
    destinationCountry: string | null;
    createdAt: string;
    patient: { id: string; name: string | null; email: string | null; country: string | null };
    _count: { quotes: number; payments: number };
}

const STATUS_COLORS: Record<string, string> = {
    NEW: 'bg-slate-100 text-slate-700',
    QUOTE_SHARED: 'bg-blue-50 text-blue-700',
    IN_PROGRESS: 'bg-amber-50 text-amber-700',
    CONFIRMED: 'bg-indigo-50 text-indigo-700',
    ACCEPTED: 'bg-purple-50 text-purple-700',
    COMPLETED: 'bg-green-50 text-green-700',
    CLOSED: 'bg-gray-100 text-gray-600',
};

const STATUSES = ['', 'NEW', 'QUOTE_SHARED', 'IN_PROGRESS', 'CONFIRMED', 'ACCEPTED', 'COMPLETED', 'CLOSED'];

export default function AdminCasesPage() {
    const [cases, setCases] = useState<CaseItem[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const pageSize = 20;

    useEffect(() => {
        const fetchCases = async () => {
            setLoading(true);
            setError('');
            try {
                const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
                if (search) params.set('search', search);
                if (statusFilter) params.set('status', statusFilter);
                const res = await fetch(`/api/admin/cases?${params}`);
                if (!res.ok) throw new Error('Failed to fetch cases');
                const data = await res.json();
                setCases(data.cases);
                setTotal(data.total);
            } catch (err: any) {
                setError(err.message || 'Failed to load cases');
            } finally {
                setLoading(false);
            }
        };
        fetchCases();
    }, [page, search, statusFilter]);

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
                    <h1 className="text-2xl font-bold text-slate-900">Case Management</h1>
                    <p className="text-slate-500 mt-1">{total} total cases</p>
                </div>
                <div className="p-3 bg-indigo-50 rounded-lg">
                    <Briefcase size={24} className="text-indigo-600" />
                </div>
            </header>

            <div className="flex gap-3 flex-wrap">
                <form onSubmit={handleSearch} className="flex gap-2 flex-1">
                    <div className="relative flex-1 min-w-48">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Search by reference, treatment or patient..."
                            value={searchInput}
                            onChange={e => setSearchInput(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                        Search
                    </button>
                </form>
                <select
                    value={statusFilter}
                    onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    {STATUSES.map(s => (
                        <option key={s} value={s}>{s || 'All Statuses'}</option>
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
                    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Reference</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Patient</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Treatment</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Status</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Quotes</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Created</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {cases.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="text-center py-10 text-slate-400">
                                            No cases found
                                        </td>
                                    </tr>
                                ) : cases.map(c => (
                                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-mono text-xs text-slate-700">
                                            {c.referenceNumber || c.id.slice(0, 8)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-900">{c.patient.name || '—'}</div>
                                            <div className="text-slate-400 text-xs">{c.patient.country || ''}</div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{c.treatmentType || '—'}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[c.status] || 'bg-slate-100 text-slate-700'}`}>
                                                {c.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{c._count.quotes}</td>
                                        <td className="px-6 py-4 text-slate-500">
                                            {new Date(c.createdAt).toLocaleDateString()}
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
                                    className="px-3 py-1.5 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50">
                                    Previous
                                </button>
                                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                                    className="px-3 py-1.5 border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50">
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
