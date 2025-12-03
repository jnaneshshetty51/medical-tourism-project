'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import Link from 'next/link';
import { Edit, X, Save, AlertCircle, Clock, CheckCircle, FileText, DollarSign, Calendar, User, Building2, TrendingUp, Filter, Eye, ChevronRight, Sparkles } from 'lucide-react';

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

    const filteredQuotesCount = quotes.length;
    const pendingCount = quotes.filter(q => q.status === 'PENDING').length;
    const acceptedCount = quotes.filter(q => q.status === 'ACCEPTED').length;
    const rejectedCount = quotes.filter(q => q.status === 'REJECTED').length;

    return (
        <DashboardLayout navLinks={hospitalNavLinks}>
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
                <div className="p-6 max-w-7xl mx-auto">
                    {/* Header Section */}
                    <div className="mb-8">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="p-2 bg-gradient-to-br from-primary to-primary-light rounded-xl shadow-lg">
                                        <DollarSign className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Quotes Management</h1>
                                        <p className="text-gray-600 mt-1">Track and manage all your submitted quotes</p>
                                    </div>
                                </div>
                            </div>
                            <Link
                                href="/hospital/quotes/templates"
                                className="group flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-primary to-primary-light text-white rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-105 font-medium"
                            >
                                <FileText className="w-5 h-5" />
                                <span>Manage Templates</span>
                                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Total Quotes</p>
                                        <p className="text-2xl font-bold text-gray-900 mt-1">{filteredQuotesCount}</p>
                                    </div>
                                    <div className="p-3 bg-blue-50 rounded-lg">
                                        <TrendingUp className="w-5 h-5 text-blue-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Pending</p>
                                        <p className="text-2xl font-bold text-yellow-600 mt-1">{pendingCount}</p>
                                    </div>
                                    <div className="p-3 bg-yellow-50 rounded-lg">
                                        <Clock className="w-5 h-5 text-yellow-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Accepted</p>
                                        <p className="text-2xl font-bold text-green-600 mt-1">{acceptedCount}</p>
                                    </div>
                                    <div className="p-3 bg-green-50 rounded-lg">
                                        <CheckCircle className="w-5 h-5 text-green-600" />
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600 font-medium">Rejected</p>
                                        <p className="text-2xl font-bold text-red-600 mt-1">{rejectedCount}</p>
                                    </div>
                                    <div className="p-3 bg-red-50 rounded-lg">
                                        <X className="w-5 h-5 text-red-600" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Filter Tabs */}
                        <div className="bg-white rounded-xl p-2 shadow-sm border border-gray-200">
                            <div className="flex flex-wrap gap-2">
                                {[
                                    { value: 'all', label: 'All Quotes', icon: Filter },
                                    { value: 'PENDING', label: 'Pending', icon: Clock },
                                    { value: 'ACCEPTED', label: 'Accepted', icon: CheckCircle },
                                    { value: 'REJECTED', label: 'Rejected', icon: X }
                                ].map(({ value, label, icon: Icon }) => (
                                    <button
                                        key={value}
                                        onClick={() => setFilter(value)}
                                        className={`group flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                                            filter === value
                                                ? 'bg-gradient-to-r from-primary to-primary-light text-white shadow-md scale-105'
                                                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                                        }`}
                                    >
                                        <Icon className={`w-4 h-4 ${filter === value ? 'text-white' : 'text-gray-500'}`} />
                                        <span>{label}</span>
                                        {filter === value && (
                                            <Sparkles className="w-3 h-3 text-white animate-pulse" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Quotes List */}
                    {quotes.length === 0 ? (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center">
                            <div className="max-w-md mx-auto">
                                <div className="p-4 bg-gray-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                                    <FileText className="w-10 h-10 text-gray-400" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">No quotes found</h3>
                                <p className="text-gray-500 mb-6">
                                    {filter === 'all' 
                                        ? "You haven't submitted any quotes yet."
                                        : `No ${filter.toLowerCase()} quotes at the moment.`}
                                </p>
                                {filter !== 'all' && (
                                    <button
                                        onClick={() => setFilter('all')}
                                        className="px-4 py-2 text-primary hover:text-primary-dark font-medium"
                                    >
                                        View all quotes →
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {quotes.map((quote, index) => (
                                <div
                                    key={quote.id}
                                    className="group bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg transition-all duration-300 overflow-hidden"
                                    style={{ animationDelay: `${index * 50}ms` }}
                                >
                                    <div className="p-6">
                                    {editingQuote === quote.id ? (
                                        // Edit Mode
                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-primary/10 rounded-lg">
                                                        <Edit className="w-5 h-5 text-primary" />
                                                    </div>
                                                    <h3 className="text-xl font-bold text-gray-900">Edit Quote</h3>
                                                </div>
                                                <button
                                                    onClick={handleCancelEdit}
                                                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                                >
                                                    <X className="w-5 h-5" />
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Procedure Name *
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={editForm.procedureName}
                                                        onChange={(e) => setEditForm({ ...editForm, procedureName: e.target.value })}
                                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Currency
                                                    </label>
                                                    <select
                                                        value={editForm.currency}
                                                        onChange={(e) => setEditForm({ ...editForm, currency: e.target.value })}
                                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                                    >
                                                        <option value="USD">USD</option>
                                                        <option value="INR">INR</option>
                                                        <option value="EUR">EUR</option>
                                                        <option value="GBP">GBP</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Minimum Cost *
                                                    </label>
                                                    <div className="relative">
                                                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            value={editForm.costMin}
                                                            onChange={(e) => setEditForm({ ...editForm, costMin: e.target.value })}
                                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Maximum Cost *
                                                    </label>
                                                    <div className="relative">
                                                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            value={editForm.costMax}
                                                            onChange={(e) => setEditForm({ ...editForm, costMax: e.target.value })}
                                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Hospital Stay (days)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        value={editForm.hospitalStayDays}
                                                        onChange={(e) => setEditForm({ ...editForm, hospitalStayDays: e.target.value })}
                                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Total Stay (days)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        value={editForm.totalStayDays}
                                                        onChange={(e) => setEditForm({ ...editForm, totalStayDays: e.target.value })}
                                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Room Type
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={editForm.roomType}
                                                        onChange={(e) => setEditForm({ ...editForm, roomType: e.target.value })}
                                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                                        placeholder="e.g., Private Room, Suite"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Valid Until
                                                    </label>
                                                    <div className="relative">
                                                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                                        <input
                                                            type="date"
                                                            value={editForm.validUntil}
                                                            onChange={(e) => setEditForm({ ...editForm, validUntil: e.target.value })}
                                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="md:col-span-2">
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Inclusions
                                                    </label>
                                                    <textarea
                                                        value={editForm.inclusions}
                                                        onChange={(e) => setEditForm({ ...editForm, inclusions: e.target.value })}
                                                        rows={3}
                                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all resize-none"
                                                        placeholder="List what's included in this quote..."
                                                    />
                                                </div>
                                                <div className="md:col-span-2">
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Exclusions
                                                    </label>
                                                    <textarea
                                                        value={editForm.exclusions}
                                                        onChange={(e) => setEditForm({ ...editForm, exclusions: e.target.value })}
                                                        rows={3}
                                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all resize-none"
                                                        placeholder="List what's not included in this quote..."
                                                    />
                                                </div>
                                                <div className="md:col-span-2">
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Notes
                                                    </label>
                                                    <textarea
                                                        value={editForm.notes}
                                                        onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                                                        rows={3}
                                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all resize-none"
                                                        placeholder="Additional notes or comments..."
                                                    />
                                                </div>
                                                <div className="md:col-span-2">
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                        Terms and Conditions
                                                    </label>
                                                    <textarea
                                                        value={editForm.termsAndConditions}
                                                        onChange={(e) => setEditForm({ ...editForm, termsAndConditions: e.target.value })}
                                                        rows={3}
                                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all resize-none"
                                                        placeholder="Terms and conditions for this quote..."
                                                    />
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200 mt-6">
                                                <button
                                                    onClick={handleCancelEdit}
                                                    className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors"
                                                    disabled={saving}
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleSaveQuote}
                                                    disabled={saving}
                                                    className="px-5 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium transition-all hover:scale-105"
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
                                        <div>
                                            {/* Header Row */}
                                            <div className="flex items-start justify-between mb-4 pb-4 border-b border-gray-200">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                                                        <h3 className="text-xl font-bold text-gray-900">
                                                            {quote.procedureName}
                                                        </h3>
                                                        <span
                                                            className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                                                                quote.status === 'ACCEPTED'
                                                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                                                    : quote.status === 'REJECTED'
                                                                    ? 'bg-red-50 text-red-700 border border-red-200'
                                                                    : 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                                                            }`}
                                                        >
                                                            {quote.status === 'ACCEPTED' && <CheckCircle className="w-3 h-3" />}
                                                            {quote.status === 'REJECTED' && <X className="w-3 h-3" />}
                                                            {quote.status === 'PENDING' && <Clock className="w-3 h-3" />}
                                                            {quote.status}
                                                        </span>
                                                        {quote.revisionRequested && (
                                                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200 flex items-center gap-1.5">
                                                                <AlertCircle className="w-3 h-3" />
                                                                Revision Requested
                                                            </span>
                                                        )}
                                                    </div>
                                                    
                                                    {/* Price Highlight */}
                                                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/10 to-primary-light/10 rounded-lg mb-4">
                                                        <DollarSign className="w-5 h-5 text-primary" />
                                                        <span className="text-2xl font-bold text-gray-900">
                                                            {quote.costMin.toLocaleString()} - {quote.costMax.toLocaleString()}
                                                        </span>
                                                        <span className="text-sm text-gray-600 font-medium">{quote.currency}</span>
                                                    </div>
                                                </div>
                                                
                                                {/* Action Buttons */}
                                                <div className="flex flex-col gap-2 ml-4">
                                                    {canEditQuote(quote) && (
                                                        <button
                                                            onClick={() => handleEditQuote(quote)}
                                                            className="group px-4 py-2 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:shadow-lg flex items-center gap-2 text-sm font-medium transition-all hover:scale-105"
                                                        >
                                                            <Edit className="w-4 h-4" />
                                                            Edit
                                                        </button>
                                                    )}
                                                    {!canEditQuote(quote) && (
                                                        <div className="px-4 py-2 bg-gray-50 text-gray-500 rounded-lg text-sm text-center border border-gray-200">
                                                            {quote.status === 'ACCEPTED' ? (
                                                                <span className="flex items-center gap-1.5 justify-center">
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
                                                        className="group px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-sm text-center font-medium transition-all hover:border-primary flex items-center gap-2 justify-center"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        View Case
                                                        <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                                                    </Link>
                                                </div>
                                            </div>

                                            {/* Details Grid */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                                                    <User className="w-5 h-5 text-gray-400 mt-0.5" />
                                                    <div>
                                                        <p className="text-xs text-gray-500 font-medium mb-0.5">Patient</p>
                                                        <p className="text-sm font-semibold text-gray-900">
                                                            {quote.case?.patient?.user?.name || quote.case?.patient?.user?.email || 'N/A'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                                                    <Building2 className="w-5 h-5 text-gray-400 mt-0.5" />
                                                    <div>
                                                        <p className="text-xs text-gray-500 font-medium mb-0.5">Case ID</p>
                                                        <p className="text-sm font-semibold text-gray-900">
                                                            {quote.caseId.slice(0, 8)} • {quote.case?.treatmentType || 'Treatment'}
                                                        </p>
                                                    </div>
                                                </div>
                                                {quote.hospitalStayDays && (
                                                    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                                                        <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                                                        <div>
                                                            <p className="text-xs text-gray-500 font-medium mb-0.5">Hospital Stay</p>
                                                            <p className="text-sm font-semibold text-gray-900">{quote.hospitalStayDays} days</p>
                                                        </div>
                                                    </div>
                                                )}
                                                {quote.totalStayDays && (
                                                    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                                                        <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                                                        <div>
                                                            <p className="text-xs text-gray-500 font-medium mb-0.5">Total Stay</p>
                                                            <p className="text-sm font-semibold text-gray-900">{quote.totalStayDays} days</p>
                                                        </div>
                                                    </div>
                                                )}
                                                {quote.roomType && (
                                                    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                                                        <Building2 className="w-5 h-5 text-gray-400 mt-0.5" />
                                                        <div>
                                                            <p className="text-xs text-gray-500 font-medium mb-0.5">Room Type</p>
                                                            <p className="text-sm font-semibold text-gray-900">{quote.roomType}</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Additional Info */}
                                            {(quote.inclusions || quote.exclusions || quote.notes) && (
                                                <div className="space-y-3 mb-4 pt-4 border-t border-gray-200">
                                                    {quote.inclusions && (
                                                        <div>
                                                            <p className="text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Inclusions</p>
                                                            <p className="text-sm text-gray-700 bg-green-50 p-3 rounded-lg border border-green-100">{quote.inclusions}</p>
                                                        </div>
                                                    )}
                                                    {quote.exclusions && (
                                                        <div>
                                                            <p className="text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Exclusions</p>
                                                            <p className="text-sm text-gray-700 bg-red-50 p-3 rounded-lg border border-red-100">{quote.exclusions}</p>
                                                        </div>
                                                    )}
                                                    {quote.notes && (
                                                        <div>
                                                            <p className="text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Notes</p>
                                                            <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg border border-blue-100">{quote.notes}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Footer */}
                                            <div className="flex items-center gap-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
                                                <span className="flex items-center gap-1.5">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    Created: {new Date(quote.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                                </span>
                                                {quote.updatedAt !== quote.createdAt && (
                                                    <span className="flex items-center gap-1.5">
                                                        <Edit className="w-3.5 h-3.5" />
                                                        Updated: {new Date(quote.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}

