'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plane, MapPin, Calendar, AlertCircle, CheckCircle, Clock, Search, Filter } from 'lucide-react';
import Link from 'next/link';

interface TravelPlan {
    id: string;
    caseId: string;
    visaStatus: string;
    flightStatus: string;
    hotelStatus: string;
    airportPickupStatus: string;
    case: {
        id: string;
        treatmentType: string | null;
        destinationCity: string | null;
        patient: {
            user: {
                name: string | null;
                email: string | null;
            };
        };
        assignedTo: {
            name: string | null;
        } | null;
    };
    requests: Array<{
        id: string;
        type: string;
        status: string;
        details: string | null;
        createdAt: string;
    }>;
}

export default function AdminTravelPage() {
    const [travelPlans, setTravelPlans] = useState<TravelPlan[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchTravelPlans();
    }, [filter]);

    const fetchTravelPlans = async () => {
        setLoading(true);
        try {
            const url = filter === 'all' 
                ? '/api/admin/travel'
                : `/api/admin/travel?status=${filter === 'pending' ? 'OPEN' : 'IN_PROGRESS'}`;
            
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                setTravelPlans(data.travelPlans || []);
            }
        } catch (error) {
            console.error('Error fetching travel plans:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            PENDING: 'bg-yellow-100 text-yellow-800',
            IN_PROGRESS: 'bg-blue-100 text-blue-800',
            APPROVED: 'bg-green-100 text-green-800',
            NOT_BOOKED: 'bg-gray-100 text-gray-800',
            REQUESTED: 'bg-yellow-100 text-yellow-800',
            BOOKED: 'bg-green-100 text-green-800',
            NOT_SCHEDULED: 'bg-gray-100 text-gray-800',
            SCHEDULED: 'bg-blue-100 text-blue-800',
            COMPLETED: 'bg-green-100 text-green-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const filteredPlans = travelPlans.filter((plan) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            plan.case.patient.user.name?.toLowerCase().includes(query) ||
            plan.case.patient.user.email?.toLowerCase().includes(query) ||
            plan.case.treatmentType?.toLowerCase().includes(query) ||
            plan.case.destinationCity?.toLowerCase().includes(query) ||
            plan.caseId.toLowerCase().includes(query)
        );
    });

    if (loading) {
        return (
            <AdminLayout title="Travel & Logistics">
                <div className="text-center py-12 text-gray-500">Loading travel plans...</div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="Travel & Logistics">
            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Travel & Logistics Management</h1>
                        <p className="text-gray-500">Manage patient travel plans, bookings, and logistics</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-lg shadow border border-gray-200 p-4">
                    <div className="flex gap-4 items-center">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Search by patient name, email, treatment, or case ID..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setFilter('all')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                    filter === 'all'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                All
                            </button>
                            <button
                                onClick={() => setFilter('pending')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                    filter === 'pending'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                Pending Requests
                            </button>
                            <button
                                onClick={() => setFilter('in_progress')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                    filter === 'in_progress'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                In Progress
                            </button>
                        </div>
                    </div>
                </div>

                {/* Travel Plans List */}
                {filteredPlans.length === 0 ? (
                    <div className="bg-white rounded-lg shadow border border-gray-200 p-12 text-center">
                        <Plane className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                        <p className="text-gray-500 text-lg">No travel plans found</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredPlans.map((plan) => (
                            <div
                                key={plan.id}
                                className="bg-white rounded-lg shadow border border-gray-200 p-6 hover:shadow-md transition-shadow"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {plan.case.patient.user.name || 'Unknown Patient'}
                                            </h3>
                                            <Link
                                                href={`/admin/cases/${plan.caseId}`}
                                                className="text-sm text-blue-600 hover:underline"
                                            >
                                                View Case
                                            </Link>
                                        </div>
                                        <p className="text-sm text-gray-600">
                                            {plan.case.treatmentType || 'Treatment'} — {plan.case.destinationCity || 'Destination'}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {plan.case.patient.user.email}
                                        </p>
                                    </div>
                                    <Link
                                        href={`/admin/travel/${plan.caseId}`}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        Manage Travel
                                    </Link>
                                </div>

                                {/* Status Grid */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                    <div className="p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Plane className="w-4 h-4 text-gray-500" />
                                            <span className="text-xs font-medium text-gray-600">Visa</span>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(plan.visaStatus)}`}>
                                            {plan.visaStatus.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                    <div className="p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Plane className="w-4 h-4 text-gray-500" />
                                            <span className="text-xs font-medium text-gray-600">Flight</span>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(plan.flightStatus)}`}>
                                            {plan.flightStatus.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                    <div className="p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-2 mb-1">
                                            <MapPin className="w-4 h-4 text-gray-500" />
                                            <span className="text-xs font-medium text-gray-600">Hotel</span>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(plan.hotelStatus)}`}>
                                            {plan.hotelStatus.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                    <div className="p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-2 mb-1">
                                            <MapPin className="w-4 h-4 text-gray-500" />
                                            <span className="text-xs font-medium text-gray-600">Pickup</span>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(plan.airportPickupStatus)}`}>
                                            {plan.airportPickupStatus.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                </div>

                                {/* Travel Requests */}
                                {plan.requests.length > 0 && (
                                    <div className="mt-4 pt-4 border-t border-gray-200">
                                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Recent Requests</h4>
                                        <div className="space-y-2">
                                            {plan.requests.slice(0, 3).map((req) => (
                                                <div
                                                    key={req.id}
                                                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                                                >
                                                    <div>
                                                        <span className="text-sm font-medium text-gray-900">{req.type}</span>
                                                        {req.details && (
                                                            <p className="text-xs text-gray-600 truncate">{req.details}</p>
                                                        )}
                                                    </div>
                                                    <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(req.status)}`}>
                                                        {req.status}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

