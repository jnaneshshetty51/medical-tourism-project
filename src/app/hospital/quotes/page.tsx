'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import Link from 'next/link';
import { Edit, X, Save, AlertCircle, Clock, CheckCircle, FileTemplate } from 'lucide-react';

export default function HospitalQuotesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [quotes, setQuotes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');
    const [editingQuote, setEditingQuote] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<any>(null);
    const [saving, setSaving] = useState(false);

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

    const handleEditQuote = (quote: any) => {
        setEditingQuote(quote.id);
        setEditForm({
            procedureName: quote.procedureName,
            costMin: quote.costMin.toString(),
            costMax: quote.costMax.toString(),
            currency: quote.currency || 'USD',
            hospitalStayDays: quote.hospitalStayDays?.toString() || '',
            totalStayDays: quote.totalStayDays?.toString() || '',
            roomType: quote.roomType || '',
            inclusions: quote.inclusions || '',
            exclusions: quote.exclusions || '',
            notes: quote.notes || '',
            termsAndConditions: quote.termsAndConditions || '',
            validUntil: quote.validUntil ? new Date(quote.validUntil).toISOString().split('T')[0] : '',
        });
    };

    const handleCancelEdit = () => {
        setEditingQuote(null);
        setEditForm(null);
    };

    const handleSaveQuote = async () => {
        if (!editingQuote) return;
        setSaving(true);
        try {
            const res = await fetch(`/api/hospital/quotes/${editingQuote}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editForm),
            });

            if (res.ok) {
                await fetchQuotes();
                setEditingQuote(null);
                setEditForm(null);
                alert('Quote updated successfully');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to update quote');
            }
        } catch (error) {
            console.error('Error updating quote:', error);
            alert('Failed to update quote');
        } finally {
            setSaving(false);
        }
    };

    const canEditQuote = (quote: any) => {
        // Can only edit if status is PENDING (not ACCEPTED or REJECTED)
        return quote.status === 'PENDING';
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
                    <Link
                        href="/hospital/quotes/templates"
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        <FileTemplate className="w-5 h-5" />
                        Manage Templates
                    </Link>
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
                                {editingQuote === quote.id ? (
                                    // Edit Mode
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-lg font-semibold text-gray-900">Edit Quote</h3>
                                            <button
                                                onClick={handleCancelEdit}
                                                className="p-2 text-gray-400 hover:text-gray-600"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Procedure Name *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={editForm.procedureName}
                                                    onChange={(e) => setEditForm({ ...editForm, procedureName: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Currency
                                                </label>
                                                <select
                                                    value={editForm.currency}
                                                    onChange={(e) => setEditForm({ ...editForm, currency: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                >
                                                    <option value="USD">USD</option>
                                                    <option value="INR">INR</option>
                                                    <option value="EUR">EUR</option>
                                                    <option value="GBP">GBP</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Minimum Cost *
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={editForm.costMin}
                                                    onChange={(e) => setEditForm({ ...editForm, costMin: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Maximum Cost *
                                                </label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={editForm.costMax}
                                                    onChange={(e) => setEditForm({ ...editForm, costMax: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Hospital Stay (days)
                                                </label>
                                                <input
                                                    type="number"
                                                    value={editForm.hospitalStayDays}
                                                    onChange={(e) => setEditForm({ ...editForm, hospitalStayDays: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Total Stay (days)
                                                </label>
                                                <input
                                                    type="number"
                                                    value={editForm.totalStayDays}
                                                    onChange={(e) => setEditForm({ ...editForm, totalStayDays: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Room Type
                                                </label>
                                                <input
                                                    type="text"
                                                    value={editForm.roomType}
                                                    onChange={(e) => setEditForm({ ...editForm, roomType: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Valid Until
                                                </label>
                                                <input
                                                    type="date"
                                                    value={editForm.validUntil}
                                                    onChange={(e) => setEditForm({ ...editForm, validUntil: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Inclusions
                                                </label>
                                                <textarea
                                                    value={editForm.inclusions}
                                                    onChange={(e) => setEditForm({ ...editForm, inclusions: e.target.value })}
                                                    rows={3}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Exclusions
                                                </label>
                                                <textarea
                                                    value={editForm.exclusions}
                                                    onChange={(e) => setEditForm({ ...editForm, exclusions: e.target.value })}
                                                    rows={3}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Notes
                                                </label>
                                                <textarea
                                                    value={editForm.notes}
                                                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                                                    rows={3}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Terms and Conditions
                                                </label>
                                                <textarea
                                                    value={editForm.termsAndConditions}
                                                    onChange={(e) => setEditForm({ ...editForm, termsAndConditions: e.target.value })}
                                                    rows={3}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                                            <button
                                                onClick={handleCancelEdit}
                                                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                                disabled={saving}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={handleSaveQuote}
                                                disabled={saving}
                                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                            >
                                                {saving ? (
                                                    <>
                                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                        Saving...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Save className="w-4 h-4" />
                                                        Save Changes
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    // View Mode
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
                                                {quote.revisionRequested && (
                                                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 flex items-center gap-1">
                                                        <AlertCircle className="w-3 h-3" />
                                                        Revision Requested
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-gray-600 mb-2">
                                                <strong>Patient:</strong> {quote.case?.patient?.user?.name || quote.case?.patient?.user?.email || 'N/A'}
                                            </p>
                                            <p className="text-gray-600 mb-2">
                                                <strong>Case:</strong> {quote.caseId.slice(0, 8)} • {quote.case?.treatmentType || 'Treatment'}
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
                                            {quote.totalStayDays && (
                                                <p className="text-sm text-gray-500">
                                                    Total Stay: {quote.totalStayDays} days
                                                </p>
                                            )}
                                            {quote.roomType && (
                                                <p className="text-sm text-gray-500">
                                                    Room Type: {quote.roomType}
                                                </p>
                                            )}
                                            {quote.inclusions && (
                                                <p className="text-sm text-gray-500 mt-2">
                                                    <strong>Inclusions:</strong> {quote.inclusions}
                                                </p>
                                            )}
                                            {quote.exclusions && (
                                                <p className="text-sm text-gray-500 mt-1">
                                                    <strong>Exclusions:</strong> {quote.exclusions}
                                                </p>
                                            )}
                                            {quote.notes && (
                                                <p className="text-sm text-gray-500 mt-2">{quote.notes}</p>
                                            )}
                                            <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    Created: {new Date(quote.createdAt).toLocaleDateString()}
                                                </span>
                                                {quote.updatedAt !== quote.createdAt && (
                                                    <span className="flex items-center gap-1">
                                                        <Edit className="w-3 h-3" />
                                                        Updated: {new Date(quote.updatedAt).toLocaleDateString()}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="ml-4 flex flex-col gap-2">
                                            {canEditQuote(quote) && (
                                                <button
                                                    onClick={() => handleEditQuote(quote)}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                    Edit
                                                </button>
                                            )}
                                            {!canEditQuote(quote) && (
                                                <div className="px-4 py-2 bg-gray-100 text-gray-500 rounded-lg text-sm text-center">
                                                    {quote.status === 'ACCEPTED' ? (
                                                        <span className="flex items-center gap-1">
                                                            <CheckCircle className="w-4 h-4" />
                                                            Accepted
                                                        </span>
                                                    ) : (
                                                        'Cannot Edit'
                                                    )}
                                                </div>
                                            )}
                                            <Link
                                                href={`/hospital/cases/${quote.caseId}`}
                                                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-sm text-center"
                                            >
                                                View Case
                                            </Link>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

