'use client';

import { useState, useEffect } from 'react';
import { X, FileText, Download, User, Calendar } from 'lucide-react';

interface DocumentVersion {
    id: string;
    name: string;
    url: string;
    version: number;
    isLatest: boolean;
    uploadedBy: string | null;
    createdAt: string;
    size: number | null;
    type: string;
}

interface DocumentHistoryModalProps {
    documentId: string;
    isOpen: boolean;
    onClose: () => void;
}

export function DocumentHistoryModal({ documentId, isOpen, onClose }: DocumentHistoryModalProps) {
    const [history, setHistory] = useState<DocumentVersion[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen && documentId) {
            fetchHistory();
        }
    }, [isOpen, documentId]);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/documents/${documentId}/history`);
            const data = await res.json();
            setHistory(data.history || []);
        } catch (error) {
            console.error('Failed to fetch history', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-2xl relative flex flex-col max-h-[90vh]">
                <div className="p-4 border-b flex items-center justify-between">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <FileText className="w-5 h-5 text-primary" />
                        Version History
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700 p-1">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                    {loading ? (
                        <div className="flex justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        </div>
                    ) : history.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">No history found.</p>
                    ) : (
                        <div className="space-y-4">
                            {history.map((doc) => (
                                <div
                                    key={doc.id}
                                    className={`p-4 rounded-lg border flex items-center justify-between ${doc.isLatest ? 'bg-primary-50 border-primary-100' : 'bg-white border-gray-200'
                                        }`}
                                >
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-gray-900">v{doc.version}</span>
                                            {doc.isLatest && (
                                                <span className="px-2 py-0.5 bg-primary text-white text-[10px] font-bold rounded uppercase">
                                                    Latest
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-sm text-gray-600 truncate max-w-md">
                                            {doc.name}
                                        </div>
                                        <div className="flex items-center gap-4 text-xs text-gray-400">
                                            <div className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(doc.createdAt).toLocaleDateString()}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <User className="w-3 h-3" />
                                                {doc.uploadedBy?.split('@')[0] || 'Unknown'}
                                            </div>
                                            <div>
                                                {(doc.size ? (doc.size / 1024 / 1024).toFixed(2) : '0')} MB
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <a
                                            href={doc.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-2 text-gray-500 hover:text-primary transition-colors"
                                            title="Download/View"
                                        >
                                            <Download className="w-5 h-5" />
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="p-4 border-t bg-gray-50 rounded-b-lg">
                    <p className="text-xs text-gray-500">
                        Documents with the same name or in critical categories (e.g., Treatment Plan) automatically maintain history when updated.
                    </p>
                </div>
            </div>
        </div>
    );
}
