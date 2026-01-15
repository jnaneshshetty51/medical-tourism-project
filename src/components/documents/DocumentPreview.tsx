'use client';

import { useState, useEffect } from 'react';
import { X, Download, FileText, Image as ImageIcon, File, ExternalLink } from 'lucide-react';

interface DocumentPreviewProps {
    document: {
        id: string;
        name: string;
        url: string;
        type: string;
        size?: number | null;
    };
    onClose: () => void;
}

export function DocumentPreview({ document, onClose }: DocumentPreviewProps) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const isImage = document.type.startsWith('image/');
    const isPDF = document.type === 'application/pdf' || document.name.toLowerCase().endsWith('.pdf');

    useEffect(() => {
        if (isImage || isPDF) {
            setPreviewUrl(document.url);
            setLoading(false);
        } else {
            setError('Preview not available for this file type. Please download to view.');
            setLoading(false);
        }
    }, [document.url, document.type, isImage, isPDF]);

    const handleDownload = () => {
        const link = window.document.createElement('a');
        link.href = document.url;
        link.download = document.name;
        window.document.body.appendChild(link);
        link.click();
        window.document.body.removeChild(link);
    };

    const getFileIcon = () => {
        if (isImage) return <ImageIcon className="w-12 h-12 text-primary-light" />;
        if (isPDF) return <FileText className="w-12 h-12 text-red-500" />;
        return <File className="w-12 h-12 text-gray-500" />;
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                    <div className="flex items-center gap-3">
                        {getFileIcon()}
                        <div>
                            <h3 className="font-semibold text-gray-900">{document.name}</h3>
                            {document.size && (
                                <p className="text-sm text-gray-500">
                                    {(document.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleDownload}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Download"
                        >
                            <Download className="w-5 h-5 text-gray-600" />
                        </button>
                        <a
                            href={document.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Open in new tab"
                        >
                            <ExternalLink className="w-5 h-5 text-gray-600" />
                        </a>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Close"
                        >
                            <X className="w-5 h-5 text-gray-600" />
                        </button>
                    </div>
                </div>

                {/* Preview Content */}
                <div className="flex-1 overflow-auto p-4 bg-gray-50">
                    {loading ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500">
                            <File className="w-16 h-16 mb-4 text-gray-400" />
                            <p className="text-lg font-medium mb-2">{error}</p>
                            <button
                                onClick={handleDownload}
                                className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
                            >
                                Download File
                            </button>
                        </div>
                    ) : isImage ? (
                        <div className="flex items-center justify-center h-full">
                            <img
                                src={previewUrl || ''}
                                alt={document.name}
                                className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                                onError={() => setError('Failed to load image')}
                            />
                        </div>
                    ) : isPDF ? (
                        <div className="h-full w-full bg-gray-100 rounded-lg">
                            <iframe
                                src={`${previewUrl || ''}#toolbar=1&navpanes=1&scrollbar=1`}
                                className="w-full h-full border-0 rounded-lg"
                                title={document.name}
                                onLoad={() => setLoading(false)}
                                onError={() => {
                                    setError('Failed to load PDF preview. The file may be corrupted or require download.');
                                    setLoading(false);
                                }}
                            />
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500">
                            <File className="w-16 h-16 mb-4 text-gray-400" />
                            <p className="text-lg font-medium mb-2">Preview not available</p>
                            <p className="text-sm text-gray-400 mb-4">This file type cannot be previewed in the browser.</p>
                            <button
                                onClick={handleDownload}
                                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
                            >
                                Download File
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

