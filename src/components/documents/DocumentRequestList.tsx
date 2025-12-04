'use client';

import { useState, useEffect } from 'react';
import { FileText, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface DocumentRequest {
    id: string;
    documentType: string;
    description: string | null;
    priority: string;
    status: string;
    createdAt: string;
    fulfilledAt: string | null;
    isRequestedByPatient?: boolean;
    requestedByUser?: {
        id: string;
        name: string | null;
        email: string | null;
        role: string;
    } | null;
    fulfilledDocument: {
        id: string;
        name: string;
        url: string;
    } | null;
    case: {
        id: string;
        treatmentType: string | null;
    };
}

interface DocumentRequestListProps {
    caseId?: string;
}

export function DocumentRequestList({ caseId }: DocumentRequestListProps) {
    const [requests, setRequests] = useState<DocumentRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'pending' | 'fulfilled'>('all');

    useEffect(() => {
        fetchRequests();
    }, [caseId, filter]);

    const fetchRequests = async () => {
        try {
            const url = caseId
                ? `/api/patient/documents/requests?caseId=${caseId}&status=${filter === 'all' ? '' : filter === 'pending' ? 'PENDING' : 'FULFILLED'}`
                : `/api/patient/documents/requests?status=${filter === 'all' ? '' : filter === 'pending' ? 'PENDING' : 'FULFILLED'}`;
            
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                setRequests(data.requests || []);
            }
        } catch (error) {
            console.error('Error fetching document requests:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'FULFILLED':
                return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'CANCELLED':
                return <XCircle className="w-5 h-5 text-red-500" />;
            case 'IN_PROGRESS':
                return <Clock className="w-5 h-5 text-yellow-500" />;
            default:
                return <AlertCircle className="w-5 h-5 text-gray-400" />;
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'URGENT':
                return 'bg-red-100 text-red-800';
            case 'HIGH':
                return 'bg-orange-100 text-orange-800';
            case 'NORMAL':
                return 'bg-primary/20 text-blue-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) {
        return <div className="text-gray-500">Loading requests...</div>;
    }

    if (requests.length === 0) {
        return (
            <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>No document requests found.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex gap-2 border-b border-gray-200">
                <button
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 font-medium text-sm ${
                        filter === 'all'
                            ? 'border-b-2 border-primary-light text-primary'
                            : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    All
                </button>
                <button
                    onClick={() => setFilter('pending')}
                    className={`px-4 py-2 font-medium text-sm ${
                        filter === 'pending'
                            ? 'border-b-2 border-primary-light text-primary'
                            : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Pending
                </button>
                <button
                    onClick={() => setFilter('fulfilled')}
                    className={`px-4 py-2 font-medium text-sm ${
                        filter === 'fulfilled'
                            ? 'border-b-2 border-primary-light text-primary'
                            : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Fulfilled
                </button>
            </div>

            <div className="space-y-3">
                {requests.map((request) => (
                    <div
                        key={request.id}
                        className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    {getStatusIcon(request.status)}
                                    <h4 className="font-semibold text-gray-900">
                                        {request.documentType.replace(/_/g, ' ')}
                                    </h4>
                                    <span
                                        className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(
                                            request.priority
                                        )}`}
                                    >
                                        {request.priority}
                                    </span>
                                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                        {request.status}
                                    </span>
                                </div>
                                {request.description && (
                                    <p className="text-sm text-gray-600 mb-2">{request.description}</p>
                                )}
                                <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                                    <span>
                                        Requested: {new Date(request.createdAt).toLocaleDateString()}
                                    </span>
                                    {request.requestedByUser && (
                                        <span className={`px-2 py-1 rounded ${
                                            request.isRequestedByPatient 
                                                ? 'bg-blue-50 text-blue-700' 
                                                : 'bg-purple-50 text-purple-700'
                                        }`}>
                                            {request.isRequestedByPatient 
                                                ? 'You requested' 
                                                : `Requested by ${request.requestedByUser.name || 'Hospital'}`}
                                        </span>
                                    )}
                                    {request.fulfilledAt && (
                                        <span>
                                            Fulfilled: {new Date(request.fulfilledAt).toLocaleDateString()}
                                        </span>
                                    )}
                                    {request.case.treatmentType && (
                                        <span>Case: {request.case.treatmentType}</span>
                                    )}
                                </div>
                                {request.status === 'PENDING' && !request.isRequestedByPatient && (
                                    <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded">
                                        <p className="text-sm text-yellow-800">
                                            <strong>Action Required:</strong> Please upload this document.
                                        </p>
                                    </div>
                                )}
                                {request.fulfilledDocument && (
                                    <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded">
                                        <p className="text-sm text-green-800">
                                            <strong>Document provided:</strong>{' '}
                                            <a
                                                href={request.fulfilledDocument.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-primary hover:underline"
                                            >
                                                {request.fulfilledDocument.name}
                                            </a>
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

