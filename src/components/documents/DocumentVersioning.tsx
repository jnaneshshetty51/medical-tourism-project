'use client';

import { useState, useEffect } from 'react';
import { History, Download, Eye, ChevronDown, ChevronUp, FileText, Calendar } from 'lucide-react';
import { DocumentPreview } from './DocumentPreview';

interface DocumentVersion {
    id: string;
    url: string;
    type: string;
    size: number | null;
    version: number;
    isLatest: boolean;
    uploadedBy: string | null;
    createdAt: string;
}

interface DocumentGroup {
    name: string;
    versions: DocumentVersion[];
    latestVersion: DocumentVersion;
    totalVersions: number;
}

interface DocumentVersioningProps {
    caseId: string;
}

export function DocumentVersioning({ caseId }: DocumentVersioningProps) {
    const [documentGroups, setDocumentGroups] = useState<DocumentGroup[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedDocs, setExpandedDocs] = useState<Set<string>>(new Set());
    const [previewDoc, setPreviewDoc] = useState<DocumentVersion | null>(null);

    useEffect(() => {
        fetchVersions();
    }, [caseId]);

    const fetchVersions = async () => {
        try {
            const res = await fetch(`/api/patient/cases/${caseId}/documents/versions`);
            if (res.ok) {
                const data = await res.json();
                setDocumentGroups(data.documents || []);
            }
        } catch (error) {
            console.error('Error fetching document versions:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleExpand = (docName: string) => {
        const newExpanded = new Set(expandedDocs);
        if (newExpanded.has(docName)) {
            newExpanded.delete(docName);
        } else {
            newExpanded.add(docName);
        }
        setExpandedDocs(newExpanded);
    };

    const handleDownload = (url: string, name: string) => {
        const link = document.createElement('a');
        link.href = url;
        link.download = name;
        window.document.body.appendChild(link);
        link.click();
        window.document.body.removeChild(link);
    };

    if (loading) {
        return (
            <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-gray-500 mt-2">Loading document versions...</p>
            </div>
        );
    }

    if (documentGroups.length === 0) {
        return (
            <div className="text-center py-8 text-gray-500">
                <History className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                <p>No documents with version history found.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {documentGroups.map((group) => {
                const isExpanded = expandedDocs.has(group.name);
                const hasMultipleVersions = group.totalVersions > 1;

                return (
                    <div key={group.name} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                        {/* Document Header */}
                        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 flex-1">
                                    <FileText className="w-5 h-5 text-gray-400" />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-medium text-gray-900 truncate">{group.name}</h4>
                                            {hasMultipleVersions && (
                                                <span className="px-2 py-0.5 text-xs font-medium bg-primary/20 text-primary-dark rounded-full">
                                                    {group.totalVersions} versions
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                                            <span>Latest: v{group.latestVersion.version}</span>
                                            <span>
                                                {new Date(group.latestVersion.createdAt).toLocaleDateString()}
                                            </span>
                                            {group.latestVersion.size && (
                                                <span>{(group.latestVersion.size / 1024 / 1024).toFixed(2)} MB</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() =>
                                            setPreviewDoc({
                                                id: group.latestVersion.id,
                                                name: group.name,
                                                url: group.latestVersion.url,
                                                type: group.latestVersion.type,
                                                size: group.latestVersion.size,
                                                version: group.latestVersion.version,
                                                isLatest: true,
                                                uploadedBy: group.latestVersion.uploadedBy,
                                                createdAt: group.latestVersion.createdAt,
                                            })
                                        }
                                        className="p-2 text-gray-400 hover:text-primary transition-colors"
                                        title="Preview"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDownload(group.latestVersion.url, group.name)}
                                        className="p-2 text-gray-400 hover:text-green-600 transition-colors"
                                        title="Download latest"
                                    >
                                        <Download className="w-4 h-4" />
                                    </button>
                                    {hasMultipleVersions && (
                                        <button
                                            onClick={() => toggleExpand(group.name)}
                                            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                                            title="View version history"
                                        >
                                            {isExpanded ? (
                                                <ChevronUp className="w-4 h-4" />
                                            ) : (
                                                <ChevronDown className="w-4 h-4" />
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Version History */}
                        {isExpanded && hasMultipleVersions && (
                            <div className="divide-y divide-gray-100">
                                {group.versions.map((version) => (
                                    <div
                                        key={version.id}
                                        className={`px-4 py-3 flex items-center justify-between ${
                                            version.isLatest ? 'bg-primary/10' : 'hover:bg-gray-50'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 flex-1">
                                            <div className="flex flex-col items-center">
                                                <span
                                                    className={`text-xs font-medium ${
                                                        version.isLatest
                                                            ? 'text-primary-dark bg-primary/20'
                                                            : 'text-gray-500 bg-gray-100'
                                                    } px-2 py-1 rounded`}
                                                >
                                                    v{version.version}
                                                </span>
                                                {version.isLatest && (
                                                    <span className="text-xs text-primary mt-1">Latest</span>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-3 text-sm">
                                                    <Calendar className="w-4 h-4 text-gray-400" />
                                                    <span className="text-gray-600">
                                                        {new Date(version.createdAt).toLocaleString()}
                                                    </span>
                                                    {version.size && (
                                                        <span className="text-gray-500">
                                                            {(version.size / 1024 / 1024).toFixed(2)} MB
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() =>
                                                    setPreviewDoc({
                                                        id: version.id,
                                                        name: `${group.name} (v${version.version})`,
                                                        url: version.url,
                                                        type: version.type,
                                                        size: version.size,
                                                        version: version.version,
                                                        isLatest: version.isLatest,
                                                        uploadedBy: version.uploadedBy,
                                                        createdAt: version.createdAt,
                                                    })
                                                }
                                                className="p-1.5 text-gray-400 hover:text-primary transition-colors"
                                                title="Preview"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() =>
                                                    handleDownload(
                                                        version.url,
                                                        `${group.name}_v${version.version}`
                                                    )
                                                }
                                                className="p-1.5 text-gray-400 hover:text-green-600 transition-colors"
                                                title="Download"
                                            >
                                                <Download className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            })}

            {/* Document Preview Modal */}
            {previewDoc && (
                <DocumentPreview
                    document={previewDoc}
                    onClose={() => setPreviewDoc(null)}
                />
            )}
        </div>
    );
}

