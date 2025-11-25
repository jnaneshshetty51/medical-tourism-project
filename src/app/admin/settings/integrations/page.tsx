'use client';

import { useState } from 'react';
import { CheckCircle, XCircle, Loader2, CreditCard, Mail } from 'lucide-react';

export default function IntegrationsTestPage() {
    const [loading, setLoading] = useState<string | null>(null);
    const [results, setResults] = useState<{ [key: string]: { success: boolean; message: string } }>({});

    const testIntegration = async (type: 'razorpay' | 'email') => {
        setLoading(type);
        try {
            const res = await fetch('/api/admin/integrations/test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type }),
            });
            const data = await res.json();
            setResults(prev => ({ ...prev, [type]: data }));
        } catch (error) {
            setResults(prev => ({ ...prev, [type]: { success: false, message: 'Test failed unexpectedly.' } }));
        } finally {
            setLoading(null);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">Integration Status</h1>
                <p className="text-gray-500">Verify your external service connections.</p>
            </div>

            <div className="grid gap-6">
                {/* Razorpay Card */}
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <CreditCard className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">Razorpay</h3>
                                <p className="text-sm text-gray-500">Payment Gateway</p>
                            </div>
                        </div>
                        <button
                            onClick={() => testIntegration('razorpay')}
                            disabled={loading === 'razorpay'}
                            className="px-4 py-2 bg-gray-900 text-white rounded-md text-sm font-medium hover:bg-gray-800 disabled:opacity-50 flex items-center gap-2"
                        >
                            {loading === 'razorpay' && <Loader2 className="w-4 h-4 animate-spin" />}
                            Test Connection
                        </button>
                    </div>

                    {results.razorpay && (
                        <div className={`mt-4 p-4 rounded-md flex items-center gap-3 ${results.razorpay.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                            }`}>
                            {results.razorpay.success ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                            <span className="text-sm font-medium">{results.razorpay.message}</span>
                        </div>
                    )}
                </div>

                {/* Email Card */}
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-purple-50 rounded-lg">
                                <Mail className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">Resend</h3>
                                <p className="text-sm text-gray-500">Email Service</p>
                            </div>
                        </div>
                        <button
                            onClick={() => testIntegration('email')}
                            disabled={loading === 'email'}
                            className="px-4 py-2 bg-gray-900 text-white rounded-md text-sm font-medium hover:bg-gray-800 disabled:opacity-50 flex items-center gap-2"
                        >
                            {loading === 'email' && <Loader2 className="w-4 h-4 animate-spin" />}
                            Send Test Email
                        </button>
                    </div>

                    {results.email && (
                        <div className={`mt-4 p-4 rounded-md flex items-center gap-3 ${results.email.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                            }`}>
                            {results.email.success ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                            <span className="text-sm font-medium">{results.email.message}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
