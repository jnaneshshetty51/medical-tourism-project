'use client';


import { useState, useEffect, useCallback } from 'react';
import { FileText, Download, Eye, UploadCloud, History, Archive, Share2, Calendar, AlertTriangle, Plus } from 'lucide-react';
import { DocumentUploader } from '@/components/documents/DocumentUploader';
import { DocumentPreview } from '@/components/documents/DocumentPreview';
import { DocumentVersioning } from '@/components/documents/DocumentVersioning';
import { SecureShareModal } from '@/components/documents/SecureShareModal';
import { DocumentRequestModal } from '@/components/documents/DocumentRequestModal';
import { DocumentRequestList } from '@/components/documents/DocumentRequestList';
import { patientNavLinks } from '@/lib/patientNav';

export default function DocumentsPage() {
    const [cases, setCases] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCaseId, setSelectedCaseId] = useState('');
    const [previewDoc, setPreviewDoc] = useState<any | null>(null);
    const [activeTab, setActiveTab] = useState<'documents' | 'versions' | 'requests'>('documents');
    const [downloadingZip, setDownloadingZip] = useState<string | null>(null);
    const [shareModalOpen, setShareModalOpen] = useState(false);
    const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
    const [requestModalOpen, setRequestModalOpen] = useState(false);

    const refreshCases = useCallback(async () => {
        try {
            const res = await fetch('/api/patient/cases');
            if (!res.ok) {
                throw new Error('Unable to load cases');
            }
            const data = await res.json();
            setCases(data.cases || []);
            setSelectedCaseId((current) => current || (data.cases?.[0]?.id ?? ''));
        } catch (error) {
            console.error('Failed to refresh documents list', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshCases();
    }, [refreshCases]);

    const handleDownloadAll = async () => {
        if (!selectedCaseId) return;

        setDownloadingZip(selectedCaseId);
        try {
            const res = await fetch(`/api/patient/cases/${selectedCaseId}/documents/download-zip`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({}),
            });

            if (!res.ok) {
                throw new Error('Failed to create ZIP file');
            }

            // Get filename from Content-Disposition header or create one
            const contentDisposition = res.headers.get('Content-Disposition');
            let filename = 'documents.zip';
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename="(.+)"/);
                if (filenameMatch) {
                    filename = filenameMatch[1];
                }
            }

            // Download the blob
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading ZIP:', error);
            alert('Failed to download documents. Please try again.');
        } finally {
            setDownloadingZip(null);
        }
    };

    return (
        <>
            <div className="mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">My Documents</h1>
                        <p className="text-gray-500">Access your medical records and travel documents.</p>
                    </div>
                    {selectedCaseId && (
                        <button
                            onClick={handleDownloadAll}
                            disabled={downloadingZip === selectedCaseId}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Archive className="w-4 h-4" />
                            {downloadingZip === selectedCaseId ? 'Downloading...' : 'Download All as ZIP'}
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div className="mb-6 border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                    <button
                        onClick={() => setActiveTab('documents')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'documents'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        <FileText className="w-4 h-4 inline mr-2" />
                        All Documents
                    </button>
                    <button
                        onClick={() => setActiveTab('versions')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'versions'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        <History className="w-4 h-4 inline mr-2" />
                        Version History
                    </button>
                    <button
                        onClick={() => setActiveTab('requests')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'requests'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        <FileText className="w-4 h-4 inline mr-2" />
                        Document Requests
                    </button>
                </nav>
            </div>

            {
                loading ? (
                    <div className="text-gray-500">Loading documents...</div>
                ) : cases.length === 0 ? (
                    <div className="text-gray-500">No documents found.</div>
                ) : (
                    <div className="space-y-8">
                        {/* Upload Section */}
                        {activeTab === 'documents' && (
                            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="p-3 rounded-full bg-blue-50 text-blue-600">
                                        <UploadCloud className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">Upload new documents</h2>
                                        <p className="text-sm text-gray-500">
                                            Share lab reports, prescriptions, insurance letters or identity proofs securely with your care team.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-4 items-center">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Case</label>
                                        <select
                                            value={selectedCaseId}
                                            onChange={(e) => setSelectedCaseId(e.target.value)}
                                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                        >
                                            {cases.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.treatmentType || 'Treatment'} — {c.destinationCity || 'Destination'}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        Patient uploads are versioned automatically and visible to your assigned care coordinator.
                                    </div>
                                </div>

                                <DocumentUploader
                                    caseId={selectedCaseId}
                                    onUploadComplete={refreshCases}
                                    disabled={!selectedCaseId}
                                />
                            </div>
                        )}

                        {/* Document List or Version History */}
                        {activeTab === 'documents' ? (
                            cases.map((c) => {
                                let legacyDocs: any[] = [];
                                if (Array.isArray(c.documents)) {
                                    legacyDocs = c.documents;
                                } else if (typeof c.documents === 'string') {
                                    try {
                                        legacyDocs = JSON.parse(c.documents);
                                    } catch (error) {
                                        legacyDocs = [];
                                    }
                                }

                                const allDocs = [...legacyDocs, ...(c.files || [])];

                                if (allDocs.length === 0) return null;

                                return (
                                    <div key={c.id} className="bg-white rounded-lg shadow overflow-hidden">
                                        <div className="px-4 py-3 bg-gray-50 border-b">
                                            <h3 className="font-medium text-gray-900">
                                                {c.treatmentType} <span className="text-gray-500 text-sm">({c.destinationCity})</span>
                                            </h3>
                                        </div>
                                        <ul className="divide-y divide-gray-200">
                                            {allDocs.map((doc: any, idx: number) => (
                                                <li key={doc.id || idx} className="px-4 py-4 flex items-center justify-between hover:bg-gray-50">
                                                    <div className="flex items-center">
                                                        <FileText className="h-5 w-5 text-gray-400 mr-3" />
                                                        <div>
                                                            <p className="text-sm font-medium text-blue-600 truncate">{doc.name}</p>
                                                            <p className="text-xs text-gray-500">
                                                                {doc.type || 'File'} • {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : 'Unknown Date'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => setPreviewDoc(doc)}
                                                            className="p-2 text-gray-400 hover:text-gray-600"
                                                            title="Preview"
                                                        >
                                                            <Eye className="w-5 h-5" />
                                                        </button>
                                                        <a
                                                            href={doc.url}
                                                            download
                                                            className="p-2 text-gray-400 hover:text-gray-600"
                                                            title="Download"
                                                        >
                                                            <Download className="w-5 h-5" />
                                                        </a>
                                                        {doc.id && (
                                                            <button
                                                                onClick={() => {
                                                                    setSelectedDocId(doc.id);
                                                                    setShareModalOpen(true);
                                                                }}
                                                                className="p-2 text-gray-400 hover:text-gray-600"
                                                                title="Share"
                                                            >
                                                                <Share2 className="w-5 h-5" />
                                                            </button>
                                                        )}
                                                        {doc.expiresAt && (
                                                            <div className="flex items-center gap-1 px-2 py-1 rounded text-xs" title={`Expires: ${new Date(doc.expiresAt).toLocaleDateString()}`}>
                                                                {new Date(doc.expiresAt) < new Date() ? (
                                                                    <span className="text-red-600 flex items-center gap-1">
                                                                        <AlertTriangle className="w-4 h-4" />
                                                                        Expired
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-yellow-600 flex items-center gap-1">
                                                                        <Calendar className="w-4 h-4" />
                                                                        Expires {new Date(doc.expiresAt).toLocaleDateString()}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                );
                            })) : activeTab === 'versions' ? (
                                selectedCaseId ? (
                                    <DocumentVersioning caseId={selectedCaseId} />
                                ) : (
                                    <div className="text-center py-8 text-gray-500">
                                        <p>Please select a case to view document versions.</p>
                                    </div>
                                )
                            ) : (
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-lg font-semibold text-gray-900">Document Requests</h3>
                                    {selectedCaseId && (
                                        <button
                                            onClick={() => setRequestModalOpen(true)}
                                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                        >
                                            <Plus className="w-4 h-4" />
                                            Request Document
                                        </button>
                                    )}
                                </div>
                                <DocumentRequestList caseId={selectedCaseId || undefined} />
                            </div>
                        )}
                    </div>
                )
            }

            {/* Document Preview Modal */}
            {
                previewDoc && (
                    <DocumentPreview
                        document={previewDoc}
                        onClose={() => setPreviewDoc(null)}
                    />
                )
            }

            {/* Share Modal */}
            {
                selectedDocId && (
                    <SecureShareModal
                        documentId={selectedDocId}
                        isOpen={shareModalOpen}
                        onClose={() => {
                            setShareModalOpen(false);
                            setSelectedDocId(null);
                        }}
                    />
                )
            }

            {/* Document Request Modal */}
            {
                selectedCaseId && (
                    <DocumentRequestModal
                        caseId={selectedCaseId}
                        isOpen={requestModalOpen}
                        onClose={() => setRequestModalOpen(false)}
                        onRequestCreated={() => {
                            if (activeTab === 'requests') {
                                // Refresh requests list
                                window.location.reload();
                            }
                        }}
                    />
                )
            }
        </>
    );
}
