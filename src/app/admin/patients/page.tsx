'use client';

import { useEffect, useState } from 'react';
import { Search, Users, AlertCircle } from 'lucide-react';

interface Patient {
    id: string;
    name: string | null;
    email: string | null;
    phone: string | null;
    country: string | null;
    city: string | null;
    createdAt: string;
    _count: { createdCases: number };
}

export default function AdminPatientsPage() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const pageSize = 20;

    useEffect(() => {
        const fetchPatients = async () => {
            setLoading(true);
            setError('');
            try {
                const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
                if (search) params.set('search', search);
                const res = await fetch(`/api/admin/patients?${params}`);
                if (!res.ok) throw new Error('Failed to fetch patients');
                const data = await res.json();
                setPatients(data.patients);
                setTotal(data.total);
            } catch (err: any) {
                setError(err.message || 'Failed to load patients');
            } finally {
                setLoading(false);
            }
        };
        fetchPatients();
    }, [page, search]);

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
                    <h1 className="text-2xl font-bold text-slate-900">Patient Registry</h1>
                    <p className="text-slate-500 mt-1">{total} registered patients</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                    <Users size={24} className="text-blue-600" />
                </div>
            </header>

            <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Search by name, email or phone..."
                        value={searchInput}
                        onChange={e => setSearchInput(e.target.value)}
                    />
                </div>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                    Search
                </button>
                {search && (
                    <button type="button" onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }}
                        className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
                        Clear
                    </button>
                )}
            </form>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2">
                    <AlertCircle size={18} />
                    {error}
                    <button onClick={() => setPage(p => p)} className="ml-auto text-sm underline">Retry</button>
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
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Name</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Email</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Country</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Cases</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Joined</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {patients.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-10 text-slate-400">
                                            No patients found
                                        </td>
                                    </tr>
                                ) : patients.map(p => (
                                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900">{p.name || '—'}</td>
                                        <td className="px-6 py-4 text-slate-600">{p.email || '—'}</td>
                                        <td className="px-6 py-4 text-slate-600">{p.country || '—'}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                                                {p._count.createdCases} cases
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500">
                                            {new Date(p.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500">
                                Page {page} of {totalPages} ({total} total)
                            </span>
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
