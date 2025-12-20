'use client';

import { useState } from 'react';
import { FileText, Share2, Eye, Download, History } from 'lucide-react';
import { SecureShareModal } from './SecureShareModal';
import { DocumentHistoryModal } from './DocumentHistoryModal';

interface Document {
    id: string;
    name: string;
    url: string;
    type: string;
    size: number | null;
    category: string | null;
    version: number;
    createdAt: string;
    uploadedBy: string | null;
}

interface DocumentListProps {
    documents: Document[];
}

export function DocumentList({ documents }: DocumentListProps) {
    const [shareModalOpen, setShareModalOpen] = useState(false);
    const [historyModalOpen, setHistoryModalOpen] = useState(false);
    const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

    const handleShare = (id: string) => {
        setSelectedDocId(id);
        setShareModalOpen(true);
    };

    const handleHistory = (id: string) => {
        setSelectedDocId(id);
        setHistoryModalOpen(true);
    };

    const handlePreview = (url: string) => {
        window.open(url, '_blank');
    };

    return (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul role="list" className="divide-y divide-gray-200">
                {documents.map((doc) => (
                    <li key={doc.id}>
                        <div className="px-4 py-4 flex items-center sm:px-6">
                            <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between">
                                <div className="truncate">
                                    <div className="flex text-sm items-center">
                                        <p className="font-medium text-primary truncate">{doc.name}</p>
                                        <button
                                            onClick={() => handleHistory(doc.id)}
                                            className="ml-2 px-1.5 py-0.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded text-[10px] font-bold flex items-center gap-1 transition-colors"
                                            title="View Version History"
                                        >
                                            v{doc.version}
                                            <History className="w-3 h-3" />
                                        </button>
                                    </div>
                                    <div className="mt-2 flex">
                                        <div className="flex items-center text-sm text-gray-500">
                                            <FileText className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                                            <p>
                                                {doc.category || 'General'} • {(doc.size ? (doc.size / 1024 / 1024).toFixed(2) : '0')} MB
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4 flex-shrink-0 sm:mt-0 sm:ml-5">
                                    <div className="flex -space-x-1 overflow-hidden">
                                        <button
                                            onClick={() => handlePreview(doc.url)}
                                            className="p-2 text-gray-400 hover:text-gray-500"
                                            title="Preview"
                                        >
                                            <Eye className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleShare(doc.id)}
                                            className="p-2 text-gray-400 hover:text-gray-500"
                                            title="Share"
                                        >
                                            <Share2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>

            {selectedDocId && (
                <>
                    <SecureShareModal
                        documentId={selectedDocId}
                        isOpen={shareModalOpen}
                        onClose={() => setShareModalOpen(false)}
                    />
                    <DocumentHistoryModal
                        documentId={selectedDocId}
                        isOpen={historyModalOpen}
                        onClose={() => setHistoryModalOpen(false)}
                    />
                </>
            )}
        </div>
    );
}
