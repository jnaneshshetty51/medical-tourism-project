'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

export default function HospitalCaseDetailPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const params = useParams();
    const caseId = params?.caseId as string;

    const [caseData, setCaseData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'overview' | 'quote' | 'documents' | 'messages'>('overview');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated' && session?.user?.role === 'HOSPITAL') {
            fetchCaseData();
        } else if (status === 'authenticated') {
            router.push('/');
        }
    }, [status, session, router, caseId]);

    const fetchCaseData = async () => {
        try {
            const res = await fetch(`/api/hospital/cases/${caseId}`);
            if (res.ok) {
                const data = await res.json();
                setCaseData(data);
            }
        } catch (error) {
            console.error('Error fetching case data:', error);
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

    if (!caseData) {
        return (
            <DashboardLayout navLinks={hospitalNavLinks}>
                <div className="p-6">
                    <p className="text-gray-500">Case not found</p>
                </div>
            </DashboardLayout>
        );
    }

    const { case: caseRecord, assignment } = caseData;

    return (
        <DashboardLayout navLinks={hospitalNavLinks}>
            <div className="p-6">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">
                        Case {caseRecord.id.slice(0, 8)}
                    </h1>
                    <p className="text-gray-500">
                        Status: <span className="font-medium">{assignment.status}</span>
                    </p>
                </div>

                {/* Tabs */}
                <div className="mb-6 border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                        {[
                            { id: 'overview', label: 'Overview' },
                            { id: 'quote', label: 'Quote' },
                            { id: 'documents', label: 'Documents' },
                            { id: 'messages', label: 'Messages' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                    activeTab === tab.id
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Tab Content */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Patient Information</h2>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-500">Name</p>
                                    <p className="font-medium">{caseRecord.patient?.name || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Email</p>
                                    <p className="font-medium">{caseRecord.patient?.email || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Phone</p>
                                    <p className="font-medium">{caseRecord.patient?.phone || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Country</p>
                                    <p className="font-medium">{caseRecord.patient?.country || 'N/A'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Case Details</h2>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-500">Treatment Type</p>
                                    <p className="font-medium">{caseRecord.treatmentType || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Destination</p>
                                    <p className="font-medium">{caseRecord.destinationCity || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Instructions</p>
                                    <p className="font-medium">{assignment.instructions || 'No instructions'}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Due Date</p>
                                    <p className="font-medium">
                                        {assignment.dueDate
                                            ? new Date(assignment.dueDate).toLocaleDateString()
                                            : 'No due date'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'quote' && (
                    <QuoteSubmissionTab
                        caseId={caseId}
                        existingQuotes={caseRecord.quotes || []}
                        onQuoteSubmitted={fetchCaseData}
                    />
                )}

                {activeTab === 'documents' && (
                    <DocumentsTab caseId={caseId} documents={caseRecord.documents || []} />
                )}

                {activeTab === 'messages' && (
                    <MessagesTab caseId={caseId} messages={caseRecord.messages || []} />
                )}
            </div>
        </DashboardLayout>
    );
}

function QuoteSubmissionTab({ caseId, existingQuotes, onQuoteSubmitted }: any) {
    const [formData, setFormData] = useState({
        procedureName: '',
        costMin: '',
        costMax: '',
        currency: 'USD',
        hospitalStayDays: '',
        totalStayDays: '',
        roomType: '',
        inclusions: '',
        exclusions: '',
        notes: '',
        validUntil: '',
    });
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const res = await fetch('/api/hospital/quotes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    caseId,
                    ...formData,
                    costMin: parseFloat(formData.costMin),
                    costMax: parseFloat(formData.costMax),
                }),
            });

            if (res.ok) {
                alert('Quote submitted successfully!');
                setFormData({
                    procedureName: '',
                    costMin: '',
                    costMax: '',
                    currency: 'USD',
                    hospitalStayDays: '',
                    totalStayDays: '',
                    roomType: '',
                    inclusions: '',
                    exclusions: '',
                    notes: '',
                    validUntil: '',
                });
                onQuoteSubmitted();
            } else {
                const error = await res.json();
                alert(`Error: ${error.error || 'Failed to submit quote'}`);
            }
        } catch (error) {
            console.error('Error submitting quote:', error);
            alert('Failed to submit quote');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Existing Quotes */}
            {existingQuotes.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Existing Quotes</h2>
                    <div className="space-y-4">
                        {existingQuotes.map((quote: any) => (
                            <div
                                key={quote.id}
                                className="p-4 border border-gray-200 rounded-lg"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="font-medium">{quote.procedureName}</h3>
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
                                <p className="text-sm text-gray-600">
                                    ${quote.costMin} - ${quote.costMax} {quote.currency}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Quote Submission Form */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Submit New Quote</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Procedure Name *
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.procedureName}
                                onChange={(e) =>
                                    setFormData({ ...formData, procedureName: e.target.value })
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Currency
                            </label>
                            <select
                                value={formData.currency}
                                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="USD">USD</option>
                                <option value="EUR">EUR</option>
                                <option value="INR">INR</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Minimum Cost *
                            </label>
                            <input
                                type="number"
                                required
                                step="0.01"
                                value={formData.costMin}
                                onChange={(e) => setFormData({ ...formData, costMin: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Maximum Cost *
                            </label>
                            <input
                                type="number"
                                required
                                step="0.01"
                                value={formData.costMax}
                                onChange={(e) => setFormData({ ...formData, costMax: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Hospital Stay Days
                            </label>
                            <input
                                type="number"
                                value={formData.hospitalStayDays}
                                onChange={(e) =>
                                    setFormData({ ...formData, hospitalStayDays: e.target.value })
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Total Stay Days
                            </label>
                            <input
                                type="number"
                                value={formData.totalStayDays}
                                onChange={(e) =>
                                    setFormData({ ...formData, totalStayDays: e.target.value })
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Room Type</label>
                        <input
                            type="text"
                            value={formData.roomType}
                            onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Inclusions</label>
                        <textarea
                            value={formData.inclusions}
                            onChange={(e) => setFormData({ ...formData, inclusions: e.target.value })}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Exclusions</label>
                        <textarea
                            value={formData.exclusions}
                            onChange={(e) => setFormData({ ...formData, exclusions: e.target.value })}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            rows={4}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Valid Until</label>
                        <input
                            type="date"
                            value={formData.validUntil}
                            onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                    >
                        {submitting ? 'Submitting...' : 'Submit Quote'}
                    </button>
                </form>
            </div>
        </div>
    );
}

function DocumentsTab({ caseId, documents }: any) {
    const [uploading, setUploading] = useState(false);
    const [docs, setDocs] = useState(documents);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('category', 'GENERAL');

        try {
            // First upload file
            const uploadRes = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            if (uploadRes.ok) {
                const { url, name, type, size } = await uploadRes.json();

                // Then create document record
                const docRes = await fetch(`/api/hospital/cases/${caseId}/documents`, {
                    method: 'POST',
                    body: formData,
                });

                if (docRes.ok) {
                    const { document } = await docRes.json();
                    setDocs([document, ...docs]);
                    alert('Document uploaded successfully!');
                }
            }
        } catch (error) {
            console.error('Error uploading document:', error);
            alert('Failed to upload document');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">Documents</h2>
                    <label className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer">
                        {uploading ? 'Uploading...' : 'Upload Document'}
                        <input
                            type="file"
                            className="hidden"
                            onChange={handleFileUpload}
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                            disabled={uploading}
                        />
                    </label>
                </div>
                {docs.length === 0 ? (
                    <p className="text-gray-500">No documents uploaded</p>
                ) : (
                    <div className="space-y-2">
                        {docs.map((doc: any) => (
                            <div
                                key={doc.id}
                                className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                            >
                                <div>
                                    <p className="font-medium">{doc.name}</p>
                                    <p className="text-sm text-gray-500">
                                        {new Date(doc.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <a
                                    href={doc.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-700"
                                >
                                    View →
                                </a>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function MessagesTab({ caseId, messages: initialMessages }: any) {
    const [messages, setMessages] = useState(initialMessages);
    const [newMessage, setNewMessage] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => {
        fetchMessages();
    }, [caseId]);

    const fetchMessages = async () => {
        try {
            const res = await fetch(`/api/hospital/messages?caseId=${caseId}`);
            if (res.ok) {
                const data = await res.json();
                setMessages(data.messages || []);
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        setSending(true);
        try {
            const res = await fetch('/api/hospital/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    caseId,
                    content: newMessage,
                }),
            });

            if (res.ok) {
                setNewMessage('');
                fetchMessages();
            }
        } catch (error) {
            console.error('Error sending message:', error);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Messages</h2>
            <div className="space-y-4 mb-4" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {messages.length === 0 ? (
                    <p className="text-gray-500">No messages yet</p>
                ) : (
                    messages.map((msg: any) => (
                        <div
                            key={msg.id}
                            className={`p-3 rounded-lg ${
                                msg.senderId === msg.sender?.id
                                    ? 'bg-blue-50 ml-8'
                                    : 'bg-gray-50 mr-8'
                            }`}
                        >
                            <p className="font-medium text-sm">{msg.sender?.name || 'Unknown'}</p>
                            <p className="text-gray-700">{msg.content}</p>
                            <p className="text-xs text-gray-400 mt-1">
                                {new Date(msg.createdAt).toLocaleString()}
                            </p>
                        </div>
                    ))
                )}
            </div>
            <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                    type="submit"
                    disabled={sending || !newMessage.trim()}
                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                    Send
                </button>
            </form>
        </div>
    );
}

