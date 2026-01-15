import React from 'react';
import { AlertCircle, Calendar, FileText, CheckCircle2, Clock, MapPin, User, Mail, Phone, Globe } from 'lucide-react';
import StatusBadge from '@/components/dashboard/StatusBadge';
import { getCaseUnifiedStatus } from '@/lib/case-status';

interface CaseDetail {
    id: string;
    referenceNumber?: string;
    status: string;
    treatmentType: string | null;
    destinationCity: string | null;
    patientNarrative: string;
    requiredDiagnostics: Array<{ name: string; status: string }>;
    adminNotes?: string | null;
    assignmentSla: {
        dueAt: string;
        remainingHours: number;
        status: 'GREEN' | 'AMBER' | 'RED';
    };
    patient: {
        name: string | null;
        email: string | null;
        phone: string | null;
        country: string | null;
    };
    assignment?: {
        id: string;
        status: string;
        instructions: string | null;
        dueDate: string | null;
        createdAt: string;
    } | null;
    documents: any[];
}

interface OverviewTabProps {
    caseDetail: CaseDetail;
    onDecline?: () => void;
    onComplete?: () => void;
    statusUpdating?: boolean;
    assignmentBadge?: React.ReactNode;
}

export default function OverviewTab({
    caseDetail,
    onDecline,
    onComplete,
    statusUpdating,
    assignmentBadge
}: OverviewTabProps) {
    const diagnosticStatusColor = (status: string) => {
        switch (status.toUpperCase()) {
            case 'COMPLETED':
                return 'text-green-700 bg-green-50 border-green-200';
            case 'PENDING':
                return 'text-amber-700 bg-amber-50 border-amber-200';
            default:
                return 'text-gray-700 bg-gray-50 border-gray-200';
        }
    };

    return (
        <div className="space-y-6 p-6">
            {/* Patient Information */}
            <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <User className="w-5 h-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-900">Patient Information</h3>
                    </div>
                    <div className="space-y-3">
                        <InfoRow icon={<User className="w-4 h-4" />} label="Name" value={caseDetail.patient.name || 'N/A'} />
                        <InfoRow icon={<Mail className="w-4 h-4" />} label="Email" value={caseDetail.patient.email || 'N/A'} />
                        <InfoRow icon={<Phone className="w-4 h-4" />} label="Phone" value={caseDetail.patient.phone || 'N/A'} />
                        <InfoRow icon={<Globe className="w-4 h-4" />} label="Country" value={caseDetail.patient.country || 'N/A'} />
                        <div className="pt-2 border-t border-gray-100">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Status</span>
                                <StatusBadge status={getCaseUnifiedStatus(caseDetail)} />
                            </div>
                        </div>
                        {assignmentBadge && (
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">SLA Status</span>
                                {assignmentBadge}
                            </div>
                        )}
                    </div>
                </div>

                {/* Medical Request */}
                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-900">Medical Request</h3>
                    </div>
                    <div className="space-y-3">
                        <InfoRow label="Treatment Type" value={caseDetail.treatmentType || 'Not specified'} />
                        <InfoRow icon={<MapPin className="w-4 h-4" />} label="Destination" value={caseDetail.destinationCity || 'Not specified'} />
                        <div className="pt-2 border-t border-gray-100">
                            <p className="text-sm font-medium text-gray-700 mb-2">Patient Narrative</p>
                            <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                {caseDetail.patientNarrative || 'Awaiting patient details'}
                            </p>
                        </div>
                        {caseDetail.adminNotes && (
                            <div className="pt-2">
                                <p className="text-sm font-medium text-gray-700 mb-2">Admin Notes</p>
                                <p className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg border border-blue-100">
                                    {caseDetail.adminNotes}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Assignment Status */}
            {caseDetail.assignment && (
                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <Calendar className="w-5 h-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-900">Assignment Details</h3>
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Instructions</p>
                            <p className="text-sm text-gray-900">{caseDetail.assignment.instructions || 'No specific instructions'}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Due Date</p>
                            <p className="text-sm text-gray-900">
                                {caseDetail.assignment.dueDate
                                    ? new Date(caseDetail.assignment.dueDate).toLocaleString()
                                    : 'Not set'}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Status</p>
                            <p className="text-sm font-semibold text-gray-900">{caseDetail.assignment.status}</p>
                        </div>
                    </div>
                    {caseDetail.assignment.status === 'PENDING' && (
                        <div className="mt-4 flex gap-3">
                            {onComplete && (
                                <button
                                    onClick={onComplete}
                                    disabled={statusUpdating}
                                    className="flex-1 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {statusUpdating ? 'Processing...' : 'Accept Assignment'}
                                </button>
                            )}
                            {onDecline && (
                                <button
                                    onClick={onDecline}
                                    className="flex-1 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                                >
                                    Decline Case
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Required Diagnostics */}
            {caseDetail.requiredDiagnostics && caseDetail.requiredDiagnostics.length > 0 && (
                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <CheckCircle2 className="w-5 h-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-900">Required Diagnostics</h3>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                        {caseDetail.requiredDiagnostics.map((diag, idx) => (
                            <div
                                key={idx}
                                className={`flex items-center justify-between p-3 rounded-lg border ${diagnosticStatusColor(diag.status)}`}
                            >
                                <span className="text-sm font-medium">{diag.name}</span>
                                <span className="text-xs font-semibold uppercase">{diag.status}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Quick Documents Access */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-900">Documents</h3>
                    </div>
                    <span className="text-sm text-gray-600">
                        {caseDetail.documents?.length || 0} file{caseDetail.documents?.length !== 1 ? 's' : ''}
                    </span>
                </div>
                {caseDetail.documents && caseDetail.documents.length > 0 ? (
                    <div className="space-y-2">
                        {caseDetail.documents.slice(0, 3).map((doc) => (
                            <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-gray-400" />
                                    <span className="text-sm text-gray-900">{doc.name}</span>
                                </div>
                                <a
                                    href={doc.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-medium text-blue-600 hover:text-blue-700"
                                >
                                    View
                                </a>
                            </div>
                        ))}
                        {caseDetail.documents.length > 3 && (
                            <p className="text-xs text-gray-500 text-center pt-2">
                                +{caseDetail.documents.length - 3} more document{caseDetail.documents.length - 3 !== 1 ? 's' : ''}
                            </p>
                        )}
                    </div>
                ) : (
                    <p className="text-sm text-gray-500">No documents uploaded yet</p>
                )}
            </div>
        </div>
    );
}

function InfoRow({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                {icon && <span className="text-gray-400">{icon}</span>}
                <span className="text-sm text-gray-600">{label}</span>
            </div>
            <span className="text-sm font-medium text-gray-900">{value}</span>
        </div>
    );
}
