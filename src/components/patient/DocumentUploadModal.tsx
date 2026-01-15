/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import FileUpload, { UploadedFileMeta } from '@/components/FileUpload';
import { X, FileText, ShieldCheck } from 'lucide-react';

interface DocumentUploadModalProps {
    caseId: string;
    onClose: () => void;
    onUploaded: () => void;
}

const DOCUMENT_CATEGORIES = [
    { value: 'MEDICAL_REPORT', label: 'Medical Report' },
    { value: 'PRESCRIPTION', label: 'Prescription' },
    { value: 'IMAGING', label: 'Imaging / Diagnostics' },
    { value: 'ID_PROOF', label: 'ID / Travel Document' },
    { value: 'OTHER', label: 'Other' },
];

export default function DocumentUploadModal({ caseId, onClose, onUploaded }: DocumentUploadModalProps) {
    const [category, setCategory] = useState<string>('MEDICAL_REPORT');
    const [statusMessage, setStatusMessage] = useState<string>('');
    const [statusType, setStatusType] = useState<'success' | 'error' | ''>('');
    const [uploadsInProgress, setUploadsInProgress] = useState(0);

    const handleUploadComplete = async (fileMeta: UploadedFileMeta) => {
        setUploadsInProgress((prev) => prev + 1);
        setStatusMessage('');
        setStatusType('');

        try {
            const response = await fetch(`/api/patient/cases/${caseId}/documents`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: fileMeta.originalName,
                    url: fileMeta.url,
                    type: fileMeta.mimeType,
                    size: fileMeta.size,
                    category,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to save document');
            }

            setStatusMessage(`Uploaded ${data.document.name}`);
            setStatusType('success');
            onUploaded();
        } catch (error: any) {
            setStatusMessage(error.message || 'Failed to upload file');
            setStatusType('error');
        } finally {
            setUploadsInProgress((prev) => Math.max(0, prev - 1));
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center px-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <div>
                        <p className="text-xs uppercase tracking-wide text-primary-light font-semibold">Secure Upload</p>
                        <h2 className="text-xl font-semibold text-gray-900">Add Documents to Case</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
                        aria-label="Close upload modal"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="px-6 py-5 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                            <label className="text-sm font-medium text-gray-700 mb-2 block">
                                Document Category
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-light focus:border-primary-light text-sm"
                            >
                                {DOCUMENT_CATEGORIES.map((item) => (
                                    <option key={item.value} value={item.value}>
                                        {item.label}
                                    </option>
                                ))}
                            </select>
                            <p className="mt-2 text-xs text-gray-500">
                                Select the category that best describes the document(s) you are uploading.
                            </p>
                        </div>
                        <div className="bg-primary/10 rounded-lg p-3 text-sm text-primary-dark flex items-start gap-2">
                            <ShieldCheck className="w-5 h-5 flex-shrink-0 mt-1" />
                            <div>
                                <p className="font-semibold">Privacy First</p>
                                <p>Your uploads are encrypted in transit and only visible to your care team.</p>
                            </div>
                        </div>
                    </div>

                    <div className="border border-dashed border-gray-300 rounded-xl p-4">
                        <FileUpload
                            bucket="documents"
                            multiple
                            accept=".pdf,.jpg,.jpeg,.png"
                            maxSize={10}
                            onUploadComplete={handleUploadComplete}
                        />
                        <p className="text-xs text-gray-500 mt-3 flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            Supported formats: PDF, JPG, PNG · Max 15MB per file
                        </p>
                    </div>

                    {statusMessage && (
                        <div
                            className={`text-sm rounded-lg px-4 py-3 ${
                                statusType === 'success'
                                    ? 'bg-green-50 text-green-700 border border-green-100'
                                    : 'bg-red-50 text-red-700 border border-red-100'
                            }`}
                        >
                            {statusMessage}
                        </div>
                    )}
                </div>

                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-sm text-gray-600">
                    <div>
                        {uploadsInProgress > 0
                            ? `Processing ${uploadsInProgress} file${uploadsInProgress > 1 ? 's' : ''}...`
                            : 'You can close this window once uploads complete.'}
                    </div>
                    <button
                        onClick={onClose}
                        className="text-primary font-medium hover:text-primary-dark"
                        disabled={uploadsInProgress > 0}
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}

