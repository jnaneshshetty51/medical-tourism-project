'use client';

import { useEffect, useState } from 'react';
import { Search, Stethoscope, AlertCircle } from 'lucide-react';

interface DoctorItem {
    id: string;
    name: string;
    email: string | null;
    specialization: string;
    isActive: boolean;
    isAvailable: boolean;
    totalCases: number;
    successRate: number;
    yearsExperience: number | null;
    createdAt: string;
    hospital: { id: string; name: string; city: string };
}

export default function AdminDoctorsPage() {
    const [doctors, setDoctors] = useState<DoctorItem[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const pageSize = 20;

    useEffect(() => {
        const fetchDoctors = async () => {
            setLoading(true);
            setError('');
            try {
                const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
                if (search) params.set('search', search);
                const res = await fetch(`/api/admin/doctors?${params}`);
                if (!res.ok) throw new Error('Failed to fetch doctors');
                const data = await res.json();
                setDoctors(data.doctors);
                setTotal(data.total);
            } catch (err: any) {
                setError(err.message || 'Failed to load doctors');
            } finally {
                setLoading(false);
            }
        };
        fetchDoctors();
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
                    <h1 className="text-2xl font-bold text-slate-900">Doctor Management</h1>
                    <p className="text-slate-500 mt-1">{total} doctors registered</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                    <Stethoscope size={24} className="text-purple-600" />
                </div>
            </header>

            <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Search by name, specialization or hospital..."
                        value={searchInput}
                        onChange={e => setSearchInput(e.target.value)}
                    />
                </div>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                    Search
                </button>
                {search && (
                    <button type="button" onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }}
                        className="px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50">Clear</button>
                )}
            </form>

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
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Doctor</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Specialization</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Hospital</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Cases</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {doctors.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-10 text-slate-400">No doctors found</td>
                                    </tr>
                                ) : doctors.map(d => (
                                    <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-900">{d.name}</div>
                                            <div className="text-slate-400 text-xs">{d.email || '—'}</div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{d.specialization}</td>
                                        <td className="px-6 py-4">
                                            <div className="text-slate-700">{d.hospital.name}</div>
                                            <div className="text-slate-400 text-xs">{d.hospital.city}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-slate-700">{d.totalCases} cases</div>
                                            <div className="text-slate-400 text-xs">{d.successRate.toFixed(0)}% success</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${d.isActive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                                                {d.isActive ? 'Active' : 'Inactive'}
                                            </span>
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
