'use client';

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { useState, useEffect, useCallback } from 'react';
import { FileText, Download, Eye, UploadCloud } from 'lucide-react';
import { DocumentUploader } from '@/components/documents/DocumentUploader';
import { patientNavLinks } from '@/lib/patientNav';

export default function DocumentsPage() {
    const [cases, setCases] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCaseId, setSelectedCaseId] = useState('');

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

    return (
        <DashboardLayout
            navLinks={patientNavLinks}
            title="Documents"
        >
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">My Documents</h1>
                <p className="text-gray-500">Access your medical records and travel documents.</p>
            </div>

            {loading ? (
                <div className="text-gray-500">Loading documents...</div>
            ) : cases.length === 0 ? (
                <div className="text-gray-500">No documents found.</div>
            ) : (
                <div className="space-y-8">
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

                    {cases.map((c) => {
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
                                                <a
                                                    href={doc.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-2 text-gray-400 hover:text-gray-600"
                                                    title="View"
                                                >
                                                    <Eye className="w-5 h-5" />
                                                </a>
                                                <a
                                                    href={doc.url}
                                                    download
                                                    className="p-2 text-gray-400 hover:text-gray-600"
                                                    title="Download"
                                                >
                                                    <Download className="w-5 h-5" />
                                                </a>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        );
                    })}
                </div>
            )}
        </DashboardLayout>
    );
}
