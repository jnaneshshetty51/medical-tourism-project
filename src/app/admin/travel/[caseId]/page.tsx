'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import {
    Plane,
    MapPin,
    Calendar,
    Shield,
    Phone,
    FileText,
    CheckCircle,
    X,
    Save,
    Plus,
    Edit,
    Trash2,
} from 'lucide-react';

interface TravelPlan {
    id: string;
    caseId: string;
    visaStatus: string;
    visaNotes: string | null;
    visaChecklist: Array<{ id: string; label: string; status: string; required?: boolean }>;
    flightStatus: string;
    flightDetails: string | null;
    hotelStatus: string;
    hotelDetails: string | null;
    airportPickupStatus: string;
    airportPickupDetails: string | null;
    travelDocuments: Array<{ id: string; title: string; status: string; description?: string }>;
    itinerary: Array<{ day: string; items: string[] }>;
    emergencyContacts: Array<{ name: string; phone: string; type?: string }>;
    insuranceOptions: Array<{ provider: string; plan: string; coverage: string; premium: string; notes?: string }>;
    localGuideInfo: {
        city?: string;
        highlights?: string[];
        safetyTips?: string[];
        culturalTips?: string[];
    };
    currencyPreference: string;
    requests: Array<{
        id: string;
        type: string;
        details: string | null;
        status: string;
        resolutionNotes: string | null;
        createdAt: string;
    }>;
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
    };
}

export default function AdminTravelDetailPage() {
    const params = useParams();
    const router = useRouter();
    const caseId = params.caseId as string;

    const [travelPlan, setTravelPlan] = useState<TravelPlan | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<
        'overview' | 'visa' | 'flight' | 'hotel' | 'pickup' | 'documents' | 'itinerary' | 'requests'
    >('overview');

    const [editingField, setEditingField] = useState<string | null>(null);
    const [editValue, setEditValue] = useState<any>(null);

    useEffect(() => {
        if (caseId) {
            fetchTravelPlan();
        }
    }, [caseId]);

    const fetchTravelPlan = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/admin/travel/${caseId}`);
            if (res.ok) {
                const data = await res.json();
                setTravelPlan(data.travelPlan);
            }
        } catch (error) {
            console.error('Error fetching travel plan:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateTravelPlan = async (updates: Record<string, any>) => {
        setSaving(true);
        try {
            const res = await fetch(`/api/admin/travel/${caseId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ updates }),
            });
            if (res.ok) {
                const data = await res.json();
                setTravelPlan(data.travelPlan);
                setEditingField(null);
            }
        } catch (error) {
            console.error('Error updating travel plan:', error);
            alert('Failed to update travel plan');
        } finally {
            setSaving(false);
        }
    };

    const updateRequestStatus = async (requestId: string, status: string, notes?: string) => {
        try {
            const res = await fetch(`/api/admin/travel/requests/${requestId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status, resolutionNotes: notes }),
            });
            if (res.ok) {
                fetchTravelPlan();
            }
        } catch (error) {
            console.error('Error updating request:', error);
            alert('Failed to update request');
        }
    };

    const handleFieldEdit = (field: string, currentValue: any) => {
        setEditingField(field);
        setEditValue(currentValue);
    };

    const handleFieldSave = () => {
        if (editingField && editValue !== null) {
            updateTravelPlan({ [editingField]: editValue });
        }
    };

    const handleChecklistToggle = (listKey: 'visaChecklist' | 'travelDocuments', itemId: string, newStatus: string) => {
        if (!travelPlan) return;
        const updatedList = travelPlan[listKey].map((item) =>
            item.id === itemId ? { ...item, status: newStatus } : item
        );
        updateTravelPlan({ [listKey]: updatedList });
    };

    if (loading) {
        return (
            <AdminLayout title="Travel Management">
                <div className="text-center py-12 text-gray-500">Loading travel plan...</div>
            </AdminLayout>
        );
    }

    if (!travelPlan) {
        return (
            <AdminLayout title="Travel Management">
                <div className="text-center py-12 text-gray-500">Travel plan not found</div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout title="Travel Management">
            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-2xl font-bold text-gray-900">Travel & Logistics</h1>
                            <Link
                                href={`/admin/cases/${caseId}`}
                                className="text-sm text-blue-600 hover:underline"
                            >
                                View Case
                            </Link>
                        </div>
                        <p className="text-gray-600">
                            {travelPlan.case.patient.user.name || 'Patient'} — {travelPlan.case.treatmentType || 'Treatment'} —{' '}
                            {travelPlan.case.destinationCity || 'Destination'}
                        </p>
                        <p className="text-sm text-gray-500">{travelPlan.case.patient.user.email}</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8 overflow-x-auto">
                        {[
                            { id: 'overview', label: 'Overview', icon: Calendar },
                            { id: 'visa', label: 'Visa', icon: FileText },
                            { id: 'flight', label: 'Flight', icon: Plane },
                            { id: 'hotel', label: 'Hotel', icon: MapPin },
                            { id: 'pickup', label: 'Airport Pickup', icon: MapPin },
                            { id: 'documents', label: 'Documents', icon: FileText },
                            { id: 'itinerary', label: 'Itinerary', icon: Calendar },
                            { id: 'requests', label: 'Requests', icon: CheckCircle },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                                    activeTab === tab.id
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Tab Content */}
                <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <StatusCard
                                title="Visa Status"
                                status={travelPlan.visaStatus}
                                onEdit={() => handleFieldEdit('visaStatus', travelPlan.visaStatus)}
                            />
                            <StatusCard
                                title="Flight Status"
                                status={travelPlan.flightStatus}
                                onEdit={() => handleFieldEdit('flightStatus', travelPlan.flightStatus)}
                            />
                            <StatusCard
                                title="Hotel Status"
                                status={travelPlan.hotelStatus}
                                onEdit={() => handleFieldEdit('hotelStatus', travelPlan.hotelStatus)}
                            />
                            <StatusCard
                                title="Pickup Status"
                                status={travelPlan.airportPickupStatus}
                                onEdit={() => handleFieldEdit('airportPickupStatus', travelPlan.airportPickupStatus)}
                            />
                        </div>
                    )}

                    {activeTab === 'visa' && (
                        <VisaSection
                            plan={travelPlan}
                            onUpdate={updateTravelPlan}
                            onChecklistToggle={handleChecklistToggle}
                        />
                    )}

                    {activeTab === 'flight' && (
                        <FlightSection plan={travelPlan} onUpdate={updateTravelPlan} />
                    )}

                    {activeTab === 'hotel' && (
                        <HotelSection plan={travelPlan} onUpdate={updateTravelPlan} />
                    )}

                    {activeTab === 'pickup' && (
                        <PickupSection plan={travelPlan} onUpdate={updateTravelPlan} />
                    )}

                    {activeTab === 'documents' && (
                        <DocumentsSection
                            plan={travelPlan}
                            onUpdate={updateTravelPlan}
                            onChecklistToggle={handleChecklistToggle}
                        />
                    )}

                    {activeTab === 'itinerary' && (
                        <ItinerarySection plan={travelPlan} onUpdate={updateTravelPlan} />
                    )}

                    {activeTab === 'requests' && (
                        <RequestsSection
                            requests={travelPlan.requests}
                            onUpdateStatus={updateRequestStatus}
                        />
                    )}
                </div>

                {/* Edit Modal */}
                {editingField && (
                    <EditModal
                        field={editingField}
                        value={editValue}
                        onSave={handleFieldSave}
                        onCancel={() => setEditingField(null)}
                        onChange={setEditValue}
                    />
                )}
            </div>
        </AdminLayout>
    );
}

function StatusCard({
    title,
    status,
    onEdit,
}: {
    title: string;
    status: string;
    onEdit: () => void;
}) {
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

    return (
        <div className="p-4 border border-gray-200 rounded-lg">
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-medium text-gray-700">{title}</h3>
                <button
                    onClick={onEdit}
                    className="text-gray-400 hover:text-gray-600"
                    title="Edit"
                >
                    <Edit className="w-4 h-4" />
                </button>
            </div>
            <span className={`text-sm px-2 py-1 rounded-full ${getStatusColor(status)}`}>
                {status.replace(/_/g, ' ')}
            </span>
        </div>
    );
}

function VisaSection({
    plan,
    onUpdate,
    onChecklistToggle,
}: {
    plan: TravelPlan;
    onUpdate: (updates: Record<string, any>) => void;
    onChecklistToggle: (listKey: 'visaChecklist' | 'travelDocuments', itemId: string, status: string) => void;
}) {
    return (
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Visa Status</label>
                <select
                    value={plan.visaStatus}
                    onChange={(e) => onUpdate({ visaStatus: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="APPROVED">Approved</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Visa Notes</label>
                <textarea
                    value={plan.visaNotes || ''}
                    onChange={(e) => onUpdate({ visaNotes: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Add notes about visa application..."
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Visa Checklist</label>
                <div className="space-y-2">
                    {plan.visaChecklist.map((item) => (
                        <label key={item.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                            <input
                                type="checkbox"
                                checked={item.status === 'COMPLETED'}
                                onChange={(e) =>
                                    onChecklistToggle('visaChecklist', item.id, e.target.checked ? 'COMPLETED' : 'PENDING')
                                }
                                className="w-4 h-4"
                            />
                            <div className="flex-1">
                                <span className="font-medium">{item.label}</span>
                                {item.required && (
                                    <span className="ml-2 text-xs text-red-600">Required</span>
                                )}
                            </div>
                            <span className={`text-xs px-2 py-1 rounded ${
                                item.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                                {item.status}
                            </span>
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
}

function FlightSection({
    plan,
    onUpdate,
}: {
    plan: TravelPlan;
    onUpdate: (updates: Record<string, any>) => void;
}) {
    return (
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Flight Status</label>
                <select
                    value={plan.flightStatus}
                    onChange={(e) => onUpdate({ flightStatus: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                    <option value="NOT_BOOKED">Not Booked</option>
                    <option value="REQUESTED">Requested</option>
                    <option value="BOOKED">Booked</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Flight Details</label>
                <textarea
                    value={plan.flightDetails || ''}
                    onChange={(e) => onUpdate({ flightDetails: e.target.value })}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Flight number, dates, times, booking reference..."
                />
            </div>
        </div>
    );
}

function HotelSection({
    plan,
    onUpdate,
}: {
    plan: TravelPlan;
    onUpdate: (updates: Record<string, any>) => void;
}) {
    return (
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hotel Status</label>
                <select
                    value={plan.hotelStatus}
                    onChange={(e) => onUpdate({ hotelStatus: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                    <option value="NOT_BOOKED">Not Booked</option>
                    <option value="REQUESTED">Requested</option>
                    <option value="BOOKED">Booked</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hotel Details</label>
                <textarea
                    value={plan.hotelDetails || ''}
                    onChange={(e) => onUpdate({ hotelDetails: e.target.value })}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Hotel name, address, check-in/out dates, booking reference..."
                />
            </div>
        </div>
    );
}

function PickupSection({
    plan,
    onUpdate,
}: {
    plan: TravelPlan;
    onUpdate: (updates: Record<string, any>) => void;
}) {
    return (
        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pickup Status</label>
                <select
                    value={plan.airportPickupStatus}
                    onChange={(e) => onUpdate({ airportPickupStatus: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                    <option value="NOT_SCHEDULED">Not Scheduled</option>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="COMPLETED">Completed</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pickup Details</label>
                <textarea
                    value={plan.airportPickupDetails || ''}
                    onChange={(e) => onUpdate({ airportPickupDetails: e.target.value })}
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Arrival flight number, date, time, passenger count, driver details..."
                />
            </div>
        </div>
    );
}

function DocumentsSection({
    plan,
    onUpdate,
    onChecklistToggle,
}: {
    plan: TravelPlan;
    onUpdate: (updates: Record<string, any>) => void;
    onChecklistToggle: (listKey: 'visaChecklist' | 'travelDocuments', itemId: string, status: string) => void;
}) {
    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Travel Documents Checklist</label>
                <div className="space-y-2">
                    {plan.travelDocuments.map((doc) => (
                        <label key={doc.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                            <input
                                type="checkbox"
                                checked={doc.status === 'COMPLETED'}
                                onChange={(e) =>
                                    onChecklistToggle('travelDocuments', doc.id, e.target.checked ? 'COMPLETED' : 'PENDING')
                                }
                                className="w-4 h-4"
                            />
                            <div className="flex-1">
                                <span className="font-medium">{doc.title}</span>
                                {doc.description && (
                                    <p className="text-sm text-gray-600">{doc.description}</p>
                                )}
                            </div>
                            <span className={`text-xs px-2 py-1 rounded ${
                                doc.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                                {doc.status}
                            </span>
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
}

function ItinerarySection({
    plan,
    onUpdate,
}: {
    plan: TravelPlan;
    onUpdate: (updates: Record<string, any>) => void;
}) {
    const [editingDay, setEditingDay] = useState<number | null>(null);
    const [dayItems, setDayItems] = useState<string>('');

    const handleEditDay = (dayIndex: number) => {
        setEditingDay(dayIndex);
        setDayItems(plan.itinerary[dayIndex].items.join('\n'));
    };

    const handleSaveDay = () => {
        if (editingDay !== null) {
            const updatedItinerary = [...plan.itinerary];
            updatedItinerary[editingDay] = {
                ...updatedItinerary[editingDay],
                items: dayItems.split('\n').filter((item) => item.trim()),
            };
            onUpdate({ itinerary: updatedItinerary });
            setEditingDay(null);
            setDayItems('');
        }
    };

    return (
        <div className="space-y-4">
            {plan.itinerary.map((day, index) => (
                <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                    <div className="flex justify-between items-center mb-2">
                        <h4 className="font-semibold text-gray-900">{day.day}</h4>
                        <button
                            onClick={() => handleEditDay(index)}
                            className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                            <Edit className="w-4 h-4" />
                        </button>
                    </div>
                    {editingDay === index ? (
                        <div className="space-y-2">
                            <textarea
                                value={dayItems}
                                onChange={(e) => setDayItems(e.target.value)}
                                rows={4}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                placeholder="Enter items, one per line"
                            />
                            <div className="flex gap-2">
                                <button
                                    onClick={handleSaveDay}
                                    className="px-3 py-1 bg-blue-600 text-white rounded text-sm"
                                >
                                    Save
                                </button>
                                <button
                                    onClick={() => {
                                        setEditingDay(null);
                                        setDayItems('');
                                    }}
                                    className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : (
                        <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                            {day.items.map((item, itemIndex) => (
                                <li key={itemIndex}>{item}</li>
                            ))}
                        </ul>
                    )}
                </div>
            ))}
        </div>
    );
}

function RequestsSection({
    requests,
    onUpdateStatus,
}: {
    requests: TravelPlan['requests'];
    onUpdateStatus: (id: string, status: string, notes?: string) => void;
}) {
    const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
    const [resolutionNotes, setResolutionNotes] = useState('');

    const handleResolve = (requestId: string) => {
        if (resolutionNotes.trim()) {
            onUpdateStatus(requestId, 'RESOLVED', resolutionNotes);
            setResolutionNotes('');
            setSelectedRequest(null);
        } else {
            alert('Please add resolution notes');
        }
    };

    if (requests.length === 0) {
        return <p className="text-gray-500">No travel requests</p>;
    }

    return (
        <div className="space-y-4">
            {requests.map((req) => (
                <div key={req.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <h4 className="font-semibold text-gray-900">{req.type}</h4>
                            {req.details && <p className="text-sm text-gray-600 mt-1">{req.details}</p>}
                            <p className="text-xs text-gray-500 mt-1">
                                Requested: {new Date(req.createdAt).toLocaleString()}
                            </p>
                        </div>
                        <span
                            className={`px-2 py-1 rounded-full text-xs ${
                                req.status === 'RESOLVED'
                                    ? 'bg-green-100 text-green-800'
                                    : req.status === 'IN_PROGRESS'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-yellow-100 text-yellow-800'
                            }`}
                        >
                            {req.status}
                        </span>
                    </div>
                    {req.resolutionNotes && (
                        <div className="mt-2 p-2 bg-gray-50 rounded text-sm text-gray-700">
                            <strong>Resolution:</strong> {req.resolutionNotes}
                        </div>
                    )}
                    {req.status !== 'RESOLVED' && (
                        <div className="mt-3 flex gap-2">
                            <button
                                onClick={() => onUpdateStatus(req.id, 'IN_PROGRESS')}
                                className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                            >
                                Mark In Progress
                            </button>
                            <button
                                onClick={() => setSelectedRequest(req.id)}
                                className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                            >
                                Resolve
                            </button>
                        </div>
                    )}
                    {selectedRequest === req.id && (
                        <div className="mt-3 p-3 bg-gray-50 rounded">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Resolution Notes
                            </label>
                            <textarea
                                value={resolutionNotes}
                                onChange={(e) => setResolutionNotes(e.target.value)}
                                rows={3}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                placeholder="Describe how the request was resolved..."
                            />
                            <div className="flex gap-2 mt-2">
                                <button
                                    onClick={() => handleResolve(req.id)}
                                    className="px-3 py-1 bg-green-600 text-white rounded text-sm"
                                >
                                    Save Resolution
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedRequest(null);
                                        setResolutionNotes('');
                                    }}
                                    className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}

function EditModal({
    field,
    value,
    onSave,
    onCancel,
    onChange,
}: {
    field: string;
    value: any;
    onSave: () => void;
    onCancel: () => void;
    onChange: (value: any) => void;
}) {
    const getOptions = (field: string) => {
        switch (field) {
            case 'visaStatus':
                return ['PENDING', 'IN_PROGRESS', 'APPROVED'];
            case 'flightStatus':
            case 'hotelStatus':
                return ['NOT_BOOKED', 'REQUESTED', 'BOOKED'];
            case 'airportPickupStatus':
                return ['NOT_SCHEDULED', 'SCHEDULED', 'COMPLETED'];
            default:
                return [];
        }
    };

    const options = getOptions(field);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h3 className="text-lg font-bold mb-4">Edit {field.replace(/([A-Z])/g, ' $1').trim()}</h3>
                {options.length > 0 ? (
                    <select
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4"
                    >
                        {options.map((opt) => (
                            <option key={opt} value={opt}>
                                {opt.replace(/_/g, ' ')}
                            </option>
                        ))}
                    </select>
                ) : (
                    <input
                        type="text"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4"
                    />
                )}
                <div className="flex gap-2">
                    <button
                        onClick={onSave}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Save
                    </button>
                    <button
                        onClick={onCancel}
                        className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}

