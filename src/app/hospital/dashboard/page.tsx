'use client';

import { useEffect, useState } from 'react';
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
    assignmentId?: string | null;
    assignmentStatus?: string | null;
    assignmentDueDate?: string | null;
    assignmentInstructions?: string | null;
    latestQuote: {
        id: string;
        status: string;
        procedureName: string;
        costMin: number;
        costMax: number;
        createdAt: string;
    } | null;
}

interface HospitalStats {
    totalAssigned: number;
    pendingQuotes: number;
    awaitingResponse: number;
    confirmed: number;
}

export default function HospitalDashboard() {
    const router = useRouter();
    const { status, data: session } = useSession();
    const [cases, setCases] = useState<HospitalCase[]>([]);
    const [stats, setStats] = useState<HospitalStats | null>(null);
    const [hospitalName, setHospitalName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }
        if (status === 'authenticated') {
            if (session?.user?.role !== 'HOSPITAL') {
                router.push('/');
                return;
            }
            fetchCases();
        }
    }, [status, session, router]);

    const fetchCases = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch('/api/hospital/cases');
            if (!res.ok) {
                if (res.status === 401) {
                    router.push('/login');
                    return;
                }
                const payload = await res.json().catch(() => ({}));
                throw new Error(payload.error || 'Unable to load hospital workspace');
            }
            const data = await res.json();
            setHospitalName(data.hospital?.name || 'Hospital');
            setCases(data.cases || []);
            setStats(data.stats || null);
        } catch (err: any) {
            console.error('Hospital dashboard load failed', err);
            setError(err.message || 'Failed to load hospital dashboard');
            setCases([]);
            setStats(null);
        } finally {
            setLoading(false);
        }
    };

    const renderStats = () => {
        const resolvedStats: HospitalStats = stats || {
            totalAssigned: 0,
            pendingQuotes: 0,
            awaitingResponse: 0,
            confirmed: 0,
        };
        const items = [
            { label: 'Assigned Cases', value: resolvedStats.totalAssigned, accent: 'border-blue-200 text-blue-700 bg-blue-50' },
            { label: 'Quotes Pending', value: resolvedStats.pendingQuotes, accent: 'border-amber-200 text-amber-700 bg-amber-50' },
            { label: 'Awaiting Response', value: resolvedStats.awaitingResponse, accent: 'border-purple-200 text-purple-700 bg-purple-50' },
            { label: 'Confirmed Plans', value: resolvedStats.confirmed, accent: 'border-emerald-200 text-emerald-700 bg-emerald-50' },
        ];
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {items.map((item) => (
                    <div key={item.label} className={`rounded-xl border ${item.accent} p-4`}>
                        <p className="text-sm text-gray-500">{item.label}</p>
                        <p className="text-2xl font-semibold mt-1">{item.value}</p>
                    </div>
                ))}
            </div>
        );
    };

    const renderCases = () => {
        if (loading) {
            return <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">Loading assigned cases…</div>;
        }

        if (error) {
            return (
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700">
                    {error}
                    <button
                        onClick={fetchCases}
                        className="ml-4 text-sm text-red-800 underline hover:no-underline"
                    >
                        Retry
                    </button>
                </div>
            );
        }

        if (cases.length === 0) {
            return (
                <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
                    No active assignments yet. Once the admin team assigns a case to your hospital, you&apos;ll see it here.
                </div>
            );
        }

        return (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Case</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assignment</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Updated</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {cases.map((caseItem) => (
                            <tr key={caseItem.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    <p className="font-semibold text-gray-900">{caseItem.treatmentType || 'Treatment plan'}</p>
                                    <p className="text-sm text-gray-500">{caseItem.destinationCity || 'Destination pending'}</p>
                                    <p className="text-xs text-gray-400 mt-1">Case #{caseItem.id.slice(0, 8)}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="text-sm font-medium text-gray-900">{caseItem.patientName || '—'}</p>
                                    <p className="text-xs text-gray-500">{caseItem.patientEmail || '—'}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <div>
                                        <span className="text-sm font-medium text-gray-900">
                                            {caseItem.assignmentStatus || 'Not assigned'}
                                        </span>
                                        {caseItem.assignmentDueDate && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                Due {new Date(caseItem.assignmentDueDate).toLocaleDateString()}
                                            </p>
                                        )}
                                        {caseItem.assignmentInstructions && (
                                            <p className="text-xs text-gray-400 mt-1">{caseItem.assignmentInstructions}</p>
                                        )}
                                    </div>
                                    {caseItem.latestQuote && (
                                        <p className="text-xs text-gray-500 mt-2">
                                            Quote: {caseItem.latestQuote.status} ({caseItem.latestQuote.procedureName})
                                        </p>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {new Date(caseItem.updatedAt).toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <HospitalLayout
            navLinks={hospitalNavLinks}
            title="Hospital Dashboard"
            subtitle={hospitalName ? `Welcome back, ${hospitalName}` : undefined}
        >
            {renderStats()}
            {renderCases()}
        </HospitalLayout>
    );
}

