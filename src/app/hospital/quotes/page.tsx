'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import Link from 'next/link';

export default function HospitalQuotesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [quotes, setQuotes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated' && session?.user?.role === 'HOSPITAL') {
            fetchQuotes();
        } else if (status === 'authenticated') {
            router.push('/');
        }
    }, [status, session, router, filter]);

    const fetchQuotes = async () => {
        try {
            const params = new URLSearchParams();
            if (filter !== 'all') {
                params.append('status', filter);
            }
            const res = await fetch(`/api/hospital/quotes?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                setQuotes(data.quotes || []);
            }
        } catch (error) {
            console.error('Error fetching quotes:', error);
        } finally {
            setLoading(false);
        }
    };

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

    return (
        <DashboardLayout navLinks={hospitalNavLinks}>
            <div className="p-6">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Quotes</h1>
                        <p className="text-gray-500">Manage submitted quotes</p>
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    <div className="flex gap-4">
                        {['all', 'PENDING', 'ACCEPTED', 'REJECTED'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                    filter === status
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                {status.charAt(0) + status.slice(1).toLowerCase()}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Quotes List */}
                {quotes.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                        <p className="text-gray-500">No quotes found</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {quotes.map((quote) => (
                            <div
                                key={quote.id}
                                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-4 mb-2">
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {quote.procedureName}
                                            </h3>
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                    quote.status === 'ACCEPTED'
                                                        ? 'bg-green-100 text-green-800'
                                                        : quote.status === 'REJECTED'
                                                        ? 'bg-red-100 text-red-800'
                                                        : 'bg-yellow-100 text-yellow-800'
                                                }`}
                                            >
                                                {quote.status}
                                            </span>
                                        </div>
                                        <p className="text-gray-600 mb-2">
                                            <strong>Patient:</strong> {quote.case?.patient?.name || 'N/A'}
                                        </p>
                                        <p className="text-gray-600 mb-2">
                                            <strong>Case:</strong> {quote.caseId.slice(0, 8)}
                                        </p>
                                        <p className="text-xl font-bold text-gray-900 mb-2">
                                            ${quote.costMin.toLocaleString()} - ${quote.costMax.toLocaleString()}{' '}
                                            {quote.currency}
                                        </p>
                                        {quote.hospitalStayDays && (
                                            <p className="text-sm text-gray-500">
                                                Hospital Stay: {quote.hospitalStayDays} days
                                            </p>
                                        )}
                                        {quote.notes && (
                                            <p className="text-sm text-gray-500 mt-2">{quote.notes}</p>
                                        )}
                                        <p className="text-xs text-gray-400 mt-2">
                                            Submitted: {new Date(quote.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <Link
                                        href={`/hospital/cases/${quote.caseId}`}
                                        className="ml-4 text-blue-600 hover:text-blue-700 font-medium"
                                    >
                                        View Case →
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

