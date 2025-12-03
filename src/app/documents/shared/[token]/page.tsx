'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { FileText, Download, AlertCircle } from 'lucide-react';

export default function SharedDocumentPage() {
    const params = useParams();
    const [document, setDocument] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (params.token) {
            fetchDocument();
        }
    }, [params.token]);

    const fetchDocument = async () => {
        try {
            const res = await fetch(`/api/documents/shared/${params.token}`);
            if (!res.ok) {
                if (res.status === 410) throw new Error('This link has expired.');
                if (res.status === 404) throw new Error('Document not found.');
                throw new Error('Failed to load document.');
            }
            const data = await res.json();
            setDocument(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                <div className="max-w-md w-full bg-white shadow rounded-lg p-6 text-center">
                    <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Access Error</h2>
                    <p className="text-gray-600">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col">
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center">
                        <Image
                            src="/images/logo.png"
                            alt="AstraVeda Global Care"
                            width={120}
                            height={40}
                            className="h-10 w-auto mr-4"
                            quality={100}
                        />
                        <h1 className="text-lg font-semibold text-gray-900">Secure Document View</h1>
                    </div>
                    {document?.patientName && (
                        <div className="text-sm text-gray-500">
                            Patient: <span className="font-medium text-gray-900">{document.patientName}</span>
                        </div>
                    )}
                </div>
            </header>

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                        <div className="flex items-center">
                            <FileText className="h-6 w-6 text-blue-500 mr-3" />
                            <div>
                                <h2 className="text-lg font-medium text-gray-900">{document.name}</h2>
                                <p className="text-sm text-gray-500">
                                    {document.type} • {(document.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                            </div>
                        </div>
                        <a
                            href={document.url}
                            download
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            <Download className="h-4 w-4 mr-2" />
                            Download
                        </a>
                    </div>

                    <div className="bg-gray-100 p-4 min-h-[600px] flex items-center justify-center">
                        {document.type.includes('pdf') ? (
                            <iframe
                                src={document.url}
                                className="w-full h-[800px] border-none shadow-sm rounded bg-white"
                                title="Document Preview"
                            />
                        ) : document.type.includes('image') ? (
                            <img
                                src={document.url}
                                alt="Document Preview"
                                className="max-w-full max-h-[800px] object-contain shadow-sm rounded"
                            />
                        ) : (
                            <div className="text-center p-12 bg-white rounded shadow-sm">
                                <FileText className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                                <p className="text-gray-500 mb-4">Preview not available for this file type.</p>
                                <a
                                    href={document.url}
                                    className="text-blue-600 hover:text-blue-800 font-medium"
                                >
                                    Download to view
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
