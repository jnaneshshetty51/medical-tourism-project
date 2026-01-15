'use client';


import { ChatWidget } from '@/components/patient/ChatWidget';
import WhatsAppChatWidget from '@/components/patient/WhatsAppChatWidget';
import HelpButton from '@/components/patient/HelpButton';
import { useState, useEffect } from 'react';
import { useApiAuth } from '@/lib/api-auth';


export default function MessagesPage() {
    const { apiClient } = useApiAuth();
    const [cases, setCases] = useState<any[]>([]);
    const [selectedCaseId, setSelectedCaseId] = useState<string>('');

    useEffect(() => {
        const fetchCases = async () => {
            try {
                const data = await apiClient.get<{ cases: any[] }>('/api/patient/cases');
                if (data.cases && data.cases.length > 0) {
                    setCases(data.cases);
                    setSelectedCaseId(data.cases[0].id);
                }
            } catch (error) {
                console.error('Error fetching cases:', error);
            }
        };
        fetchCases();
    }, [apiClient]);

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
                <p className="text-gray-500">Chat with your case managers.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-1 bg-white rounded-lg shadow p-4">
                    <h3 className="font-semibold mb-4 text-gray-700">Select Case</h3>
                    {cases.length === 0 ? (
                        <p className="text-sm text-gray-500">No active cases.</p>
                    ) : (
                        <ul className="space-y-2">
                            {cases.map((c) => (
                                <li key={c.id}>
                                    <button
                                        onClick={() => setSelectedCaseId(c.id)}
                                        className={`w-full text-left px-3 py-2 rounded-md text-sm ${selectedCaseId === c.id
                                            ? 'bg-blue-50 text-blue-700 font-medium'
                                            : 'text-gray-700 hover:bg-gray-50'
                                            }`}
                                    >
                                        {c.treatmentType || 'Unnamed Case'}
                                        <div className="text-xs text-gray-500">{c.destinationCity}</div>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="md:col-span-3">
                    {selectedCaseId ? (
                        <ChatWidget caseId={selectedCaseId} />
                    ) : (
                        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                            Select a case to view messages.
                        </div>
                    )}
                </div>
            </div>

            {/* WhatsApp Widget with Case Context */}
            {selectedCaseId && cases.find(c => c.id === selectedCaseId) && (
                <WhatsAppChatWidget
                    caseId={selectedCaseId}
                    caseTitle={cases.find(c => c.id === selectedCaseId)?.treatmentType || 'Your Case'}
                />
            )}

            {/* Help Button - Always Available */}
            <HelpButton 
                caseId={selectedCaseId || undefined}
                caseTitle={selectedCaseId ? cases.find(c => c.id === selectedCaseId)?.treatmentType : undefined}
            />
        </div>
    );
}
