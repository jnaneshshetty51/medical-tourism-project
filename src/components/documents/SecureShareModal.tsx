'use client';

import { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';

interface SecureShareModalProps {
    documentId: string;
    isOpen: boolean;
    onClose: () => void;
}

export function SecureShareModal({ documentId, isOpen, onClose }: SecureShareModalProps) {
    const [loading, setLoading] = useState(false);
    const [shareLink, setShareLink] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [expiresIn, setExpiresIn] = useState(24);

    const generateLink = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/documents/${documentId}/share`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ expiresInHours: expiresIn }),
            });
            const data = await res.json();
            if (data.link) {
                setShareLink(data.link);
            }
        } catch (error) {
            console.error('Share failed', error);
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        if (shareLink) {
            navigator.clipboard.writeText(shareLink);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-full max-w-md relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
                    <X className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-bold mb-4">Share Document</h2>

                {!shareLink ? (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Expires In (Hours)</label>
                            <select
                                value={expiresIn}
                                onChange={(e) => setExpiresIn(Number(e.target.value))}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-light focus:ring-primary-light"
                            >
                                <option value={1}>1 Hour</option>
                                <option value={24}>24 Hours</option>
                                <option value={48}>48 Hours</option>
                                <option value={168}>7 Days</option>
                            </select>
                        </div>
                        <button
                            onClick={generateLink}
                            disabled={loading}
                            className="w-full bg-primary text-white py-2 rounded hover:bg-primary-dark disabled:opacity-50"
                        >
                            {loading ? 'Generating Link...' : 'Generate Secure Link'}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="p-3 bg-gray-50 rounded border border-gray-200 break-all text-sm">
                            {shareLink}
                        </div>
                        <button
                            onClick={copyToClipboard}
                            className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-2 rounded hover:bg-green-700"
                        >
                            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            {copied ? 'Copied!' : 'Copy Link'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
