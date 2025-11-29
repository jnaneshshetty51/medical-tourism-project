'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';
import { CheckCircle, XCircle, Clock, Building2, Mail, Phone, MapPin, Globe } from 'lucide-react';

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

    if (loading || status === 'loading') {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="Hospital Registrations">
            <div className="p-6">
                {/* Filter Tabs */}
                <div className="mb-6 border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                        {[
                            { id: 'PENDING', label: 'Pending', count: registrations.filter(r => r.status === 'PENDING').length },
                            { id: 'APPROVED', label: 'Approved', count: registrations.filter(r => r.status === 'APPROVED').length },
                            { id: 'ALL', label: 'All', count: registrations.length },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setFilter(tab.id as any)}
                                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                    filter === tab.id
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                {tab.label} ({tab.count})
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Registrations List */}
                <div className="space-y-6">
                    {registrations.length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-lg">
                            <Building2 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                            <p className="text-gray-500">No registrations found</p>
                        </div>
                    ) : (
                        registrations.map((registration) => (
                            <div
                                key={registration.id}
                                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-blue-100 rounded-lg">
                                            <Building2 className="h-6 w-6 text-blue-600" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {registration.hospital.name}
                                            </h3>
                                            <p className="text-sm text-gray-500 mt-1">
                                                <MapPin className="inline h-4 w-4 mr-1" />
                                                {registration.hospital.city}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                                            registration.status === 'APPROVED'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                        }`}
                                    >
                                        {registration.status === 'APPROVED' ? (
                                            <CheckCircle className="inline h-4 w-4 mr-1" />
                                        ) : (
                                            <Clock className="inline h-4 w-4 mr-1" />
                                        )}
                                        {registration.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                                    {/* Hospital Details */}
                                    <div>
                                        <h4 className="text-sm font-semibold text-gray-700 mb-2">
                                            Hospital Information
                                        </h4>
                                        <div className="space-y-2 text-sm">
                                            <p className="flex items-center gap-2">
                                                <Building2 className="h-4 w-4 text-gray-400" />
                                                <span className="text-gray-600">{registration.hospital.name}</span>
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <MapPin className="h-4 w-4 text-gray-400" />
                                                <span className="text-gray-600">{registration.hospital.city}</span>
                                            </p>
                                            {registration.hospital.websiteUrl && (
                                                <p className="flex items-center gap-2">
                                                    <Globe className="h-4 w-4 text-gray-400" />
                                                    <a
                                                        href={registration.hospital.websiteUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-blue-600 hover:underline"
                                                    >
                                                        {registration.hospital.websiteUrl}
                                                    </a>
                                                </p>
                                            )}
                                            {registration.hospital.overview && (
                                                <p className="text-gray-600 mt-2">{registration.hospital.overview}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Contact Person */}
                                    <div>
                                        <h4 className="text-sm font-semibold text-gray-700 mb-2">
                                            Contact Person
                                        </h4>
                                        <div className="space-y-2 text-sm">
                                            <p className="flex items-center gap-2">
                                                <span className="text-gray-600 font-medium">{registration.user.name}</span>
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <Mail className="h-4 w-4 text-gray-400" />
                                                <span className="text-gray-600">{registration.user.email}</span>
                                            </p>
                                            {registration.user.phone && (
                                                <p className="flex items-center gap-2">
                                                    <Phone className="h-4 w-4 text-gray-400" />
                                                    <span className="text-gray-600">{registration.user.phone}</span>
                                                </p>
                                            )}
                                            <p className="mt-2">
                                                <span className="text-gray-600">Role: </span>
                                                <span className="font-medium">{registration.role}</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="text-xs text-gray-500 mb-4">
                                    Submitted: {new Date(registration.createdAt).toLocaleString()}
                                </div>

                                {/* Actions */}
                                {registration.status === 'PENDING' && (
                                    <div className="flex gap-3 pt-4 border-t border-gray-200">
                                        <button
                                            onClick={() => handleApprove(registration.id)}
                                            disabled={processing === registration.id}
                                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <CheckCircle className="h-4 w-4" />
                                            {processing === registration.id ? 'Processing...' : 'Approve'}
                                        </button>
                                        <button
                                            onClick={() => setRejectingId(registration.id)}
                                            disabled={processing === registration.id}
                                            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <XCircle className="h-4 w-4" />
                                            Reject
                                        </button>
                                    </div>
                                )}

                                {/* Reject Reason Modal */}
                                {rejectingId === registration.id && (
                                    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Reason for Rejection *
                                        </label>
                                        <textarea
                                            value={rejectReason}
                                            onChange={(e) => setRejectReason(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                                            rows={3}
                                            placeholder="Please provide a reason for rejection..."
                                        />
                                        <div className="flex gap-2 mt-3">
                                            <button
                                                onClick={() => handleReject(registration.id)}
                                                disabled={!rejectReason.trim() || processing === registration.id}
                                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Confirm Rejection
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setRejectingId(null);
                                                    setRejectReason('');
                                                }}
                                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}

