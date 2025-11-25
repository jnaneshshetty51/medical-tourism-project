'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import HospitalLayout from '@/components/hospital/HospitalLayout';
import { hospitalNavLinks } from '@/lib/hospitalNav';

interface HospitalCase {
    id: string;
    treatmentType: string | null;
    destinationCity: string | null;
    status: string;
    patientName: string | null;
    patientEmail: string | null;
    updatedAt: string;
    latestQuote: {
        id: string;
        status: string;
        procedureName: string;
        costMin: number;
        costMax: number;
    } | null;
    slaDueAt: string;
    slaStatus: 'GREEN' | 'AMBER' | 'RED';
    hoursRemaining: number;
}

interface Stats {
    totalAssigned: number;
    drafts: number;
    pendingQuotes: number;
    awaitingResponse: number;
    confirmed: number;
}

const statusFilters = [
    { key: '', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'revisions', label: 'Needs Revision' },
    { key: 'approved', label: 'Approved' },
];

const slaFilters = [
    { key: '', label: 'All' },
    { key: 'healthy', label: 'On Track' },
    { key: 'due_soon', label: 'Due Soon' },
    { key: 'overdue', label: 'Overdue' },
];

export default function HospitalCasesPage() {
    const { status: sessionStatus, data: session } = useSession();
    const router = useRouter();

    const [cases, setCases] = useState<HospitalCase[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [filters, setFilters] = useState({
        status: '',
        sla: '',
        city: '',
    });
    const [search, setSearch] = useState('');
    const [cities, setCities] = useState<string[]>([]);
    const [hospitalName, setHospitalName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (sessionStatus === 'unauthenticated') {
            router.push('/login');
        }
        if (sessionStatus === 'authenticated' && session?.user?.role !== 'HOSPITAL') {
            router.push('/');
        }
    }, [sessionStatus, session, router]);

    useEffect(() => {
        if (sessionStatus === 'authenticated') {
            fetchCases();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sessionStatus, filters, search]);

    const fetchCases = async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams();
            if (filters.status) params.set('status', filters.status);
            if (filters.sla) params.set('sla', filters.sla);
            if (filters.city) params.set('city', filters.city);
            if (search) params.set('q', search);
            const query = params.toString() ? `?${params.toString()}` : '';
            const res = await fetch(`/api/hospital/cases${query}`);
            if (!res.ok) {
                const payload = await res.json().catch(() => ({}));
                throw new Error(payload.error || 'Unable to fetch cases');
            }
            const payload = await res.json();
            setCases(payload.cases || []);
            setStats(payload.stats || null);
            setCities(payload.filters?.cities || []);
            setHospitalName(payload.hospital?.name || 'Hospital');
        } catch (err: any) {
            setError(err.message || 'Failed to fetch cases');
            setCases([]);
            setStats(null);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusFilter = (key: string) => {
        setFilters((prev) => ({ ...prev, status: key }));
    };

    const handleSlaFilter = (key: string) => {
        setFilters((prev) => ({ ...prev, sla: key }));
    };

    const displayStats = stats || {
        totalAssigned: 0,
        drafts: 0,
        pendingQuotes: 0,
        awaitingResponse: 0,
        confirmed: 0,
    };

    const derivedEmptyState = useMemo(() => {
        if (loading) return 'Loading assignments...';
        if (error) return error;
        if (cases.length === 0) return 'No cases match the selected filters.';
        return null;
    }, [cases.length, error, loading]);

    return (
        <HospitalLayout
            navLinks={hospitalNavLinks}
            title="Hospital Cases"
            subtitle={`Collaborate on patient cases for ${hospitalName}`}
        >
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard label="Assigned cases" value={displayStats.totalAssigned} accent="bg-blue-50 text-blue-700 border-blue-200" />
                <StatCard label="Draft quotes" value={displayStats.drafts} accent="bg-slate-50 text-slate-700 border-slate-200" />
                <StatCard label="Awaiting admin" value={displayStats.pendingQuotes} accent="bg-amber-50 text-amber-700 border-amber-200" />
                <StatCard label="Confirmed plans" value={displayStats.confirmed} accent="bg-emerald-50 text-emerald-700 border-emerald-200" />
            </section>

            <section className="bg-white border border-gray-200 rounded-2xl p-5 mb-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center">
                    <div className="flex flex-1 gap-2">
                        {statusFilters.map((chip) => (
                            <button
                                key={chip.key}
                                className={`px-3 py-2 text-sm rounded-lg border transition ${
                                    filters.status === chip.key
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'border-gray-200 text-gray-600 hover:border-gray-400'
                                }`}
                                onClick={() => handleStatusFilter(chip.key)}
                            >
                                {chip.label}
                            </button>
                        ))}
                    </div>
                    <div className="flex flex-1 gap-2">
                        {slaFilters.map((chip) => (
                            <button
                                key={chip.key}
                                className={`px-3 py-2 text-sm rounded-lg border transition ${
                                    filters.sla === chip.key
                                        ? 'bg-emerald-600 text-white border-emerald-600'
                                        : 'border-gray-200 text-gray-600 hover:border-gray-400'
                                }`}
                                onClick={() => handleSlaFilter(chip.key)}
                            >
                                {chip.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="mt-4 flex flex-col gap-3 md:flex-row">
                    <input
                        type="search"
                        placeholder="Search patient, city or case id"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    <select
                        value={filters.city}
                        onChange={(event) => setFilters((prev) => ({ ...prev, city: event.target.value }))}
                        className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="">All cities</option>
                        {cities.map((city) => (
                            <option key={city} value={city || ''}>
                                {city}
                            </option>
                        ))}
                    </select>
                </div>
            </section>

            {derivedEmptyState ? (
                <div className="bg-white border border-dashed border-gray-300 rounded-2xl py-16 text-center text-gray-500">
                    {derivedEmptyState}
                    {error && (
                        <button className="mt-4 text-blue-600 text-sm font-medium" onClick={fetchCases}>
                            Retry
                        </button>
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {cases.map((caseItem) => (
                        <article key={caseItem.id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:border-blue-200 transition">
                            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                <div>
                                    <p className="text-xs uppercase tracking-wide text-gray-400">Case #{caseItem.id.slice(0, 8)}</p>
                                    <h2 className="text-lg font-semibold text-gray-900 mt-1">
                                        {caseItem.treatmentType || 'Treatment plan pending'}
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                        {caseItem.destinationCity || 'Destination TBD'}
                                    </p>
                                    <p className="mt-3 text-sm text-gray-600">
                                        Patient: <span className="font-medium">{caseItem.patientName || '—'}</span>
                                        {caseItem.patientEmail && <span className="text-gray-400"> · {caseItem.patientEmail}</span>}
                                    </p>
                                </div>
                                <div className="flex gap-2 items-center">
                                    <SlaBadge status={caseItem.slaStatus} hours={caseItem.hoursRemaining} />
                                    <StatusPill status={caseItem.status} />
                                </div>
                            </div>
                            <div className="mt-4 grid gap-3 md:grid-cols-3">
                                <div className="rounded-xl bg-gray-50 p-3">
                                    <p className="text-xs uppercase tracking-wide text-gray-400">Quote</p>
                                    {caseItem.latestQuote ? (
                                        <>
                                            <p className="text-sm font-semibold text-gray-900">
                                                {caseItem.latestQuote.procedureName}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {caseItem.latestQuote.status} • {caseItem.latestQuote.costMin.toLocaleString()} -{' '}
                                                {caseItem.latestQuote.costMax.toLocaleString()}
                                            </p>
                                        </>
                                    ) : (
                                        <p className="text-sm text-amber-600">Draft pending</p>
                                    )}
                                </div>
                                <div className="rounded-xl bg-gray-50 p-3">
                                    <p className="text-xs uppercase tracking-wide text-gray-400">Updated</p>
                                    <p className="text-sm font-semibold text-gray-900">
                                        {new Date(caseItem.updatedAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex gap-2 justify-end">
                                    <button
                                        className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:border-gray-400"
                                        onClick={() => router.push(`/hospital/cases/${caseItem.id}`)}
                                    >
                                        Open workspace
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </HospitalLayout>
    );
}

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
    return (
        <div className={`rounded-2xl border p-4 ${accent}`}>
            <p className="text-xs uppercase tracking-wide">{label}</p>
            <p className="text-3xl font-semibold mt-1">{value}</p>
        </div>
    );
}

function StatusPill({ status }: { status: string }) {
    const palette: Record<string, string> = {
        DRAFT: 'bg-gray-100 text-gray-700',
        PENDING: 'bg-amber-100 text-amber-800',
        SUBMITTED: 'bg-blue-100 text-blue-800',
        REVISION_REQUESTED: 'bg-rose-100 text-rose-800',
        APPROVED: 'bg-emerald-100 text-emerald-700',
        ACCEPTED: 'bg-emerald-100 text-emerald-700',
    };
    const tone = palette[status] || 'bg-slate-100 text-slate-700';
    return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{status}</span>;
}

function SlaBadge({ status, hours }: { status: 'GREEN' | 'AMBER' | 'RED'; hours: number }) {
    const copy =
        status === 'RED'
            ? 'Overdue'
            : status === 'AMBER'
                ? `${Math.max(hours, 0)}h remaining`
                : `${Math.max(hours, 0)}h buffer`;
    const palette: Record<string, string> = {
        GREEN: 'bg-emerald-50 text-emerald-700 border-emerald-100',
        AMBER: 'bg-amber-50 text-amber-700 border-amber-100',
        RED: 'bg-rose-50 text-rose-700 border-rose-100',
    };
    return (
        <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${palette[status]}`}>
            SLA · {copy}
        </span>
    );
}

