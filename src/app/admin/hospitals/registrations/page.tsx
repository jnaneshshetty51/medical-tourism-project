'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { CheckCircle, XCircle, Clock, Building2, Mail, Phone, MapPin, Globe, Sparkles, TrendingUp, Users, AlertCircle, ChevronRight } from 'lucide-react';

interface Registration {
    id: string;
    userId: string;
    hospitalId: string;
    user: {
        id: string;
        name: string | null;
        email: string | null;
        phone: string | null;
        emailVerified: Date | null;
        createdAt: Date;
    };
    hospital: {
        id: string;
        name: string;
        city: string;
        websiteUrl: string | null;
        overview: string | null;
        isPartner: boolean;
    };
    role: string;
    status: 'PENDING' | 'APPROVED';
    createdAt: Date;
}

export default function HospitalRegistrationsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [registrations, setRegistrations] = useState<Registration[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'PENDING' | 'APPROVED' | 'ALL'>('PENDING');
    const [processing, setProcessing] = useState<string | null>(null);
    const [rejectReason, setRejectReason] = useState('');
    const [rejectingId, setRejectingId] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated') {
            fetchRegistrations();
        }
    }, [status, router, filter]);

    const fetchRegistrations = async () => {
        try {
            const statusParam = filter === 'ALL' ? '' : filter;
            const url = `/api/admin/hospitals/registrations${statusParam ? `?status=${statusParam}` : ''}`;
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                setRegistrations(data.registrations || []);
            }
        } catch (error) {
            console.error('Error fetching registrations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (registrationId: string) => {
        if (!confirm('Are you sure you want to approve this registration?')) {
            return;
        }

        setProcessing(registrationId);
        try {
            const res = await fetch(`/api/admin/hospitals/registrations/${registrationId}/approve`, {
                method: 'POST',
            });

            if (res.ok) {
                alert('Registration approved successfully!');
                fetchRegistrations();
            } else {
                const error = await res.json();
                alert(`Error: ${error.error || 'Failed to approve registration'}`);
            }
        } catch (error) {
            console.error('Error approving registration:', error);
            alert('Failed to approve registration');
        } finally {
            setProcessing(null);
        }
    };

    const handleReject = async (registrationId: string) => {
        if (!rejectReason.trim()) {
            alert('Please provide a reason for rejection');
            return;
        }

        if (!confirm('Are you sure you want to reject this registration?')) {
            return;
        }

        setProcessing(registrationId);
        try {
            const res = await fetch(`/api/admin/hospitals/registrations/${registrationId}/reject`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: rejectReason }),
            });

            if (res.ok) {
                alert('Registration rejected and user notified.');
                setRejectReason('');
                setRejectingId(null);
                fetchRegistrations();
            } else {
                const error = await res.json();
                alert(`Error: ${error.error || 'Failed to reject registration'}`);
            }
        } catch (error) {
            console.error('Error rejecting registration:', error);
            alert('Failed to reject registration');
        } finally {
            setProcessing(null);
        }
    };

    const pendingCount = registrations.filter(r => r.status === 'PENDING').length;
    const approvedCount = registrations.filter(r => r.status === 'APPROVED').length;
    const totalCount = registrations.length;

    if (loading || status === 'loading') {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
            <div className="p-6 max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="mb-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-gradient-to-br from-primary to-primary-light rounded-xl shadow-lg">
                            <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Hospital Registrations</h1>
                            <p className="text-gray-600 mt-1">Review and manage hospital registration requests</p>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 font-medium">Total Registrations</p>
                                    <p className="text-2xl font-bold text-gray-900 mt-1">{totalCount}</p>
                                </div>
                                <div className="p-3 bg-blue-50 rounded-lg">
                                    <Users className="w-5 h-5 text-blue-600" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 font-medium">Pending Review</p>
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
                                    <p className="text-sm text-gray-600 font-medium">Approved</p>
                                    <p className="text-2xl font-bold text-green-600 mt-1">{approvedCount}</p>
                                </div>
                                <div className="p-3 bg-green-50 rounded-lg">
                                    <CheckCircle className="w-5 h-5 text-green-600" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="bg-white rounded-xl p-2 shadow-sm border border-gray-200">
                        <div className="flex flex-wrap gap-2">
                            {[
                                { id: 'PENDING', label: 'Pending', icon: Clock, count: pendingCount },
                                { id: 'APPROVED', label: 'Approved', icon: CheckCircle, count: approvedCount },
                                { id: 'ALL', label: 'All', icon: Building2, count: totalCount },
                            ].map((tab) => {
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setFilter(tab.id as any)}
                                        className={`group flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all duration-200 ${
                                            filter === tab.id
                                                ? 'bg-gradient-to-r from-primary to-primary-light text-white shadow-md scale-105'
                                                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                                        }`}
                                    >
                                        <Icon className={`w-4 h-4 ${filter === tab.id ? 'text-white' : 'text-gray-500'}`} />
                                        <span>{tab.label}</span>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                            filter === tab.id 
                                                ? 'bg-white/20 text-white' 
                                                : 'bg-gray-200 text-gray-600'
                                        }`}>
                                            {tab.count}
                                        </span>
                                        {filter === tab.id && (
                                            <Sparkles className="w-3 h-3 text-white animate-pulse" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Registrations List */}
                <div className="space-y-5">
                    {registrations.length === 0 ? (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center">
                            <div className="max-w-md mx-auto">
                                <div className="p-4 bg-gray-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                                    <Building2 className="w-10 h-10 text-gray-400" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">No registrations found</h3>
                                <p className="text-gray-500">
                                    {filter === 'ALL' 
                                        ? "No hospital registrations at the moment."
                                        : `No ${filter.toLowerCase()} registrations at the moment.`}
                                </p>
                            </div>
                        </div>
                    ) : (
                        registrations.map((registration, index) => (
                            <div
                                key={registration.id}
                                className={`bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg transition-all duration-300 overflow-hidden ${
                                    registration.status === 'PENDING' 
                                        ? 'border-l-4 border-l-yellow-500' 
                                        : 'border-l-4 border-l-green-500'
                                }`}
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                <div className="p-6">
                                    <div className="flex items-start justify-between mb-6 pb-4 border-b border-gray-200">
                                        <div className="flex items-start gap-4 flex-1">
                                            <div className={`p-3 rounded-xl shadow-sm ${
                                                registration.status === 'APPROVED' 
                                                    ? 'bg-gradient-to-br from-green-100 to-green-50' 
                                                    : 'bg-gradient-to-br from-yellow-100 to-yellow-50'
                                            }`}>
                                                <Building2 className={`h-6 w-6 ${
                                                    registration.status === 'APPROVED' ? 'text-green-600' : 'text-yellow-600'
                                                }`} />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2 flex-wrap">
                                                    <h3 className="text-xl font-bold text-gray-900">
                                                        {registration.hospital.name}
                                                    </h3>
                                                    <span
                                                        className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border ${
                                                            registration.status === 'APPROVED'
                                                                ? 'bg-green-50 text-green-700 border-green-200'
                                                                : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                                        }`}
                                                    >
                                                        {registration.status === 'APPROVED' ? (
                                                            <CheckCircle className="h-3.5 w-3.5" />
                                                        ) : (
                                                            <Clock className="h-3.5 w-3.5" />
                                                        )}
                                                        {registration.status}
                                                    </span>
                                                    {registration.hospital.isPartner && (
                                                        <span className="px-2 py-1 bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-700 text-xs font-semibold rounded border border-yellow-200">
                                                            ⭐ Partner
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <MapPin className="h-4 w-4" />
                                                    <span>{registration.hospital.city}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                        {/* Hospital Details */}
                                        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                            <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                                                <Building2 className="h-4 w-4 text-primary" />
                                                Hospital Information
                                            </h4>
                                            <div className="space-y-3 text-sm">
                                                <div className="flex items-start gap-2">
                                                    <Building2 className="h-4 w-4 text-gray-400 mt-0.5" />
                                                    <span className="text-gray-700 font-medium">{registration.hospital.name}</span>
                                                </div>
                                                <div className="flex items-start gap-2">
                                                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                                                    <span className="text-gray-700">{registration.hospital.city}</span>
                                                </div>
                                                {registration.hospital.websiteUrl && (
                                                    <div className="flex items-start gap-2">
                                                        <Globe className="h-4 w-4 text-gray-400 mt-0.5" />
                                                        <a
                                                            href={registration.hospital.websiteUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-primary hover:underline font-medium"
                                                        >
                                                            {registration.hospital.websiteUrl}
                                                        </a>
                                                    </div>
                                                )}
                                                {registration.hospital.overview && (
                                                    <div className="mt-3 p-3 bg-white rounded-lg border border-gray-200">
                                                        <p className="text-xs text-gray-500 mb-1 font-semibold uppercase tracking-wide">Overview</p>
                                                        <p className="text-sm text-gray-700">{registration.hospital.overview}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Contact Person */}
                                        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                            <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                                                <Users className="h-4 w-4 text-primary" />
                                                Contact Person
                                            </h4>
                                            <div className="space-y-3 text-sm">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-gray-900 font-semibold">{registration.user.name || 'N/A'}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Mail className="h-4 w-4 text-gray-400" />
                                                    <span className="text-gray-700">{registration.user.email}</span>
                                                </div>
                                                {registration.user.phone && (
                                                    <div className="flex items-center gap-2">
                                                        <Phone className="h-4 w-4 text-gray-400" />
                                                        <span className="text-gray-700">{registration.user.phone}</span>
                                                    </div>
                                                )}
                                                <div className="mt-3 p-2 bg-white rounded-lg border border-gray-200">
                                                    <span className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Role: </span>
                                                    <span className="text-sm font-semibold text-gray-900">{registration.role}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-4 pb-4 border-b border-gray-200">
                                        <Clock className="h-3.5 w-3.5" />
                                        <span>Submitted: {new Date(registration.createdAt).toLocaleString('en-US', { 
                                            year: 'numeric', 
                                            month: 'short', 
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}</span>
                                    </div>

                                    {/* Actions */}
                                    {registration.status === 'PENDING' && (
                                        <div className="flex gap-3 pt-4">
                                            <button
                                                onClick={() => handleApprove(registration.id)}
                                                disabled={processing === registration.id}
                                                className="group flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all hover:scale-105"
                                            >
                                                {processing === registration.id ? (
                                                    <>
                                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                        Processing...
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle className="h-4 w-4" />
                                                        Approve Registration
                                                        <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                onClick={() => setRejectingId(registration.id)}
                                                disabled={processing === registration.id}
                                                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all hover:scale-105"
                                            >
                                                <XCircle className="h-4 w-4" />
                                                Reject
                                            </button>
                                        </div>
                                    )}

                                    {/* Reject Reason Modal */}
                                    {rejectingId === registration.id && (
                                        <div className="mt-4 p-5 bg-red-50 border-2 border-red-200 rounded-xl animate-slideDown">
                                            <div className="flex items-center gap-2 mb-3">
                                                <AlertCircle className="h-5 w-5 text-red-600" />
                                                <label className="block text-sm font-bold text-gray-900">
                                                    Reason for Rejection *
                                                </label>
                                            </div>
                                            <textarea
                                                value={rejectReason}
                                                onChange={(e) => setRejectReason(e.target.value)}
                                                className="w-full px-4 py-3 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all resize-none"
                                                rows={3}
                                                placeholder="Please provide a detailed reason for rejection..."
                                            />
                                            <div className="flex gap-3 mt-4">
                                                <button
                                                    onClick={() => handleReject(registration.id)}
                                                    disabled={!rejectReason.trim() || processing === registration.id}
                                                    className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all hover:scale-105"
                                                >
                                                    Confirm Rejection
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setRejectingId(null);
                                                        setRejectReason('');
                                                    }}
                                                    className="px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

