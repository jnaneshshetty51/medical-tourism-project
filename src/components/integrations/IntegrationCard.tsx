'use client';

import { useState } from 'react';
import { CheckCircle, XCircle, Settings, Trash2 } from 'lucide-react';

interface WebhookEndpoint {
    id: string;
    url: string;
    events: string;
    isActive: boolean;
}

export function IntegrationCard() {
    const [webhooks, setWebhooks] = useState<WebhookEndpoint[]>([]);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);

    // Form state
    const [url, setUrl] = useState('');
    const [events, setEvents] = useState<string[]>(['case.created']);
    const [secret, setSecret] = useState('');

    const fetchWebhooks = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/integrations/webhooks');
            if (res.ok) {
                const data = await res.json();
                setWebhooks(data.webhooks);
            }
        } catch (error) {
            console.error('Error fetching webhooks:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/integrations/webhooks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, events, secret })
            });

            if (res.ok) {
                setShowForm(false);
                setUrl('');
                setSecret('');
                fetchWebhooks();
            }
        } catch (error) {
            console.error('Error creating webhook:', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure?')) return;
        try {
            await fetch(`/api/integrations/webhooks?id=${id}`, { method: 'DELETE' });
            fetchWebhooks();
        } catch (error) {
            console.error('Error deleting webhook:', error);
        }
    };

    return (
        <div className="space-y-6">
            {/* Google Calendar Section (Placeholder for now) */}
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg" alt="Google Calendar" className="w-10 h-10" />
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Google Calendar</h3>
                            <p className="text-sm text-gray-500">Sync appointments automatically.</p>
                        </div>
                    </div>
                    <button className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
                        Configure
                    </button>
                </div>
            </div>

            {/* Webhooks Section */}
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Webhooks</h3>
                        <p className="text-sm text-gray-500">Push data to external systems (HMS, CRM, Accounting).</p>
                    </div>
                    <button
                        onClick={() => { setShowForm(!showForm); if (!webhooks.length) fetchWebhooks(); }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
                    >
                        {showForm ? 'Cancel' : 'Add Endpoint'}
                    </button>
                </div>

                {showForm && (
                    <form onSubmit={handleCreate} className="mb-6 bg-gray-50 p-4 rounded-md border border-gray-200">
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Endpoint URL</label>
                                <input
                                    type="url"
                                    required
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                    placeholder="https://api.example.com/webhook"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Secret (Optional)</label>
                                <input
                                    type="text"
                                    value={secret}
                                    onChange={(e) => setSecret(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>
                            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700">
                                Save Webhook
                            </button>
                        </div>
                    </form>
                )}

                <div className="space-y-4">
                    <button onClick={fetchWebhooks} className="text-sm text-blue-600 hover:underline mb-2">Refresh List</button>
                    {webhooks.map((wh) => (
                        <div key={wh.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-md border border-gray-200">
                            <div className="overflow-hidden">
                                <p className="font-medium text-gray-900 truncate">{wh.url}</p>
                                <p className="text-xs text-gray-500 font-mono mt-1">{wh.events}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${wh.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {wh.isActive ? 'Active' : 'Inactive'}
                                </span>
                                <button onClick={() => handleDelete(wh.id)} className="text-red-500 hover:text-red-700 p-1">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                    {webhooks.length === 0 && !loading && !showForm && (
                        <p className="text-gray-500 text-sm italic">No webhooks configured.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
