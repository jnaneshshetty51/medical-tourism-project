'use client';

import { useEffect, useState } from 'react';
import { Search, Building2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface HospitalItem {
    id: string;
    name: string;
    slug: string;
    city: string;
    type: string | null;
    isPartner: boolean;
    createdAt: string;
    _count: { doctors: number; caseAssignments: number };
}

export default function AdminHospitalsPage() {
    const [hospitals, setHospitals] = useState<HospitalItem[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [partnerFilter, setPartnerFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const pageSize = 20;

    useEffect(() => {
        const fetchHospitals = async () => {
            setLoading(true);
            setError('');
            try {
                const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
                if (search) params.set('search', search);
                if (partnerFilter !== '') params.set('isPartner', partnerFilter);
                const res = await fetch(`/api/admin/hospitals?${params}`);
                if (!res.ok) throw new Error('Failed to fetch hospitals');
                const data = await res.json();
                setHospitals(data.hospitals);
                setTotal(data.total);
            } catch (err: any) {
                setError(err.message || 'Failed to load hospitals');
            } finally {
                setLoading(false);
            }
        };
        fetchHospitals();
    }, [page, search, partnerFilter]);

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
                    <h1 className="text-2xl font-bold text-slate-900">Hospital records</h1>
                    <p className="text-slate-500 mt-1">{total} hospitals registered</p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-lg">
                    <Building2 size={24} className="text-emerald-600" />
                </div>
            </header>

            <div className="flex gap-3 flex-wrap">
                <form onSubmit={handleSearch} className="flex gap-2 flex-1">
                    <div className="relative flex-1 min-w-48">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            aria-label="Hospital name or city" placeholder="Search by name or city..."
                            value={searchInput}
                            onChange={e => setSearchInput(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                        Search
                    </button>
                </form>
                <select
                    aria-label="Partnership status" value={partnerFilter}
                    onChange={e => { setPartnerFilter(e.target.value); setPage(1); }}
                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="">All Hospitals</option>
                    <option value="true">Partners Only</option>
                    <option value="false">Non-Partners</option>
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
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Hospital</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">City</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Type</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Partner</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Doctors</th>
                                    <th className="text-left px-6 py-3 text-slate-500 font-medium">Cases</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {hospitals.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="text-center py-10 text-slate-400">No hospitals found</td>
                                    </tr>
                                ) : hospitals.map(h => (
                                    <tr key={h.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-900">{h.name}</div>
                                            <div className="text-slate-400 text-xs">{h.slug}</div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{h.city}</td>
                                        <td className="px-6 py-4 text-slate-600">{h.type || '—'}</td>
                                        <td className="px-6 py-4">
                                            {h.isPartner ? (
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-green-600">
                                                    <CheckCircle2 size={12} /> Partner
                                                </span>
                                            ) : (
                                                <span className="text-xs text-slate-400">—</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{h._count.doctors}</td>
                                        <td className="px-6 py-4 text-slate-600">{h._count.caseAssignments}</td>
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
