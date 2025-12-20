'use client';

import { useState, useEffect } from 'react';
import { DollarSign, CheckCircle, XCircle, AlertCircle, RefreshCcw } from 'lucide-react';

interface Refund {
    id: string;
    amount: number;
    reason: string | null;
    status: string;
    createdAt: string;
    notes: string | null;
    payment: {
        case: {
            id: string;
            treatmentType: string;
            patient: {
                user: {
                    name: string;
                    email: string;
                }
            }
        }
    }
}

export default function RefundsManager() {
    const [refunds, setRefunds] = useState<Refund[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [actionNote, setActionNote] = useState('');
    const [showRejectModal, setShowRejectModal] = useState<string | null>(null);

    const fetchRefunds = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/refunds');
            if (res.ok) {
                const data = await res.json();
                setRefunds(data.refunds || []);
            }
        } catch (error) {
            console.error('Error fetching refunds:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRefunds();
    }, []);

    const handleProcessRefund = async (id: string, status: 'PROCESSED' | 'REJECTED', reason?: string) => {
        setProcessingId(id);
        try {
            const res = await fetch(`/api/admin/refunds/${id}/process`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status,
                    reason,
                    notes: actionNote
                }),
            });

            if (res.ok) {
                alert(`Refund ${status === 'PROCESSED' ? 'approved' : 'rejected'} successfully.`);
                fetchRefunds();
                setShowRejectModal(null);
                setActionNote('');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to process refund');
            }
        } catch (error) {
            console.error('Error processing refund:', error);
            alert('An error occurred.');
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) return <div className="p-4 text-center text-gray-500">Loading refunds...</div>;

    const pendingRefunds = refunds.filter(r => r.status === 'PENDING');
    const historyRefunds = refunds.filter(r => r.status !== 'PENDING');

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <RefreshCcw className="w-5 h-5 text-blue-600" />
                    Refund Requests
                </h2>
                <button
                    onClick={fetchRefunds}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                    <RefreshCcw className="w-4 h-4" />
                </button>
            </div>

            {pendingRefunds.length === 0 && (
                <div className="p-6 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-center text-gray-500">
                    No pending refund requests.
                </div>
            )}

            <div className="grid gap-4">
                {pendingRefunds.map((refund) => (
                    <div key={refund.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs font-semibold">
                                        PENDING REVIEW
                                    </span>
                                    <span className="text-xs text-gray-400">
                                        Requested: {new Date(refund.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <h3 className="font-semibold text-gray-900">
                                    ${refund.amount.toLocaleString()} Refund
                                </h3>
                                <p className="text-sm text-gray-600 mt-1">
                                    Patient: <span className="font-medium">{refund.payment.case.patient.user.name}</span>
                                </p>
                                <p className="text-sm text-gray-600">
                                    Case: {refund.payment.case.treatmentType} (#{refund.payment.case.id.slice(0, 8)})
                                </p>
                                {refund.reason && (
                                    <div className="mt-2 p-2 bg-gray-50 rounded text-sm text-gray-700 border border-gray-100">
                                        <strong>Reason:</strong> {refund.reason}
                                    </div>
                                )}
                                {refund.notes && (
                                    <p className="mt-1 text-xs text-gray-500 italic">
                                        Notes: {refund.notes}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col gap-2 min-w-[150px]">
                                {showRejectModal === refund.id ? (
                                    <div className="p-3 bg-red-50 rounded-lg animate-in fade-in zoom-in-95">
                                        <textarea
                                            className="w-full p-2 text-sm border rounded mb-2"
                                            placeholder="Reason for rejection..."
                                            value={actionNote}
                                            onChange={(e) => setActionNote(e.target.value)}
                                        />
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleProcessRefund(refund.id, 'REJECTED', actionNote)}
                                                disabled={!actionNote || processingId === refund.id}
                                                className="flex-1 px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 disabled:opacity-50"
                                            >
                                                Confirm Reject
                                            </button>
                                            <button
                                                onClick={() => setShowRejectModal(null)}
                                                className="px-2 py-1 bg-white border border-gray-200 text-xs rounded hover:bg-gray-50"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <button
                                            onClick={() => handleProcessRefund(refund.id, 'PROCESSED')}
                                            disabled={!!processingId}
                                            className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                                        >
                                            {processingId === refund.id ? 'Processing...' : (
                                                <>
                                                    <CheckCircle className="w-4 h-4" />
                                                    Approve Refund
                                                </>
                                            )}
                                        </button>
                                        <button
                                            onClick={() => setShowRejectModal(refund.id)}
                                            disabled={!!processingId}
                                            className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-600 text-sm font-medium rounded-lg hover:bg-red-50 transition-colors"
                                        >
                                            <XCircle className="w-4 h-4" />
                                            Reject
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {historyRefunds.length > 0 && (
                <div className="mt-8">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 opacity-75">History</h3>
                    <div className="opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-300">
                        <div className="grid gap-3">
                            {historyRefunds.slice(0, 5).map(refund => (
                                <div key={refund.id} className="bg-gray-50 p-3 rounded-lg border border-gray-100 flex justify-between items-center text-sm">
                                    <div>
                                        <span className={`inline-block w-2 h-2 rounded-full mr-2 ${refund.status === 'PROCESSED' ? 'bg-green-500' : 'bg-red-500'}`} />
                                        <span className="font-medium text-gray-700">${refund.amount}</span>
                                        <span className="mx-2 text-gray-400">•</span>
                                        <span className="text-gray-600">{refund.payment.case.patient.user.name}</span>
                                    </div>
                                    <span className="text-xs text-gray-400">{new Date(refund.createdAt).toLocaleDateString()}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
